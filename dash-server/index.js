const path = require("path");
const express = require("express");
const { actions } = require("./action_config");
const { modules } = require("./module_config");
const treeKill = require('tree-kill');

// for running processes from inside nodejs
const { spawn } = require("child_process");

// for connecting to the main script
// const { WebSocket } = require("ws");

// const ws = new WebSocket("ws://192.168.0.97");
// ws.on("error", console.log);

// ws.on("open", function open() {
// ws.send("hello");
// });

// main express code

const app = express();

const http = require("http");
const server = http.createServer(app);

const port = 80;

// For connecting to dashboard frontend
const { Server: WSServer } = require("socket.io");

// For pinging ESP32 to check status
const { initWebsockets, pingURLs } = require("./ping_esp32");

const io = new WSServer(server);

app.use(express.json());

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));

// Optional feature. Just to check if process is already running
const child_processes = {};

let websockets = [];

function padZero(number) {
  return number < 10 ? '0' + number : number;
}

function getFormattedDate() {
  const now = new Date();
  
  const date = padZero(now.getDate());
  const month = padZero(now.getMonth() + 1); // Months are zero-based
  const year = now.getFullYear();
  const hours = padZero(now.getHours());
  const minutes = padZero(now.getMinutes());
  const seconds = padZero(now.getSeconds());
  
  return `${year}-${month}-${date}_${hours}:${minutes}:${seconds}`;
}

io.on("connection", (socket) => {
  console.log(`client connected ${socket.id}`);
  socket.on("disconnect", () => {
    console.log(`client disconnected ${socket.id}`);
  });

  socket.on("action_request", (msg) => {
    console.log("action_request: " + JSON.stringify(msg));

    if (msg["action"] in child_processes) {
      console.log(
        `Cannot be started  because already running : ${msg["action"]}`,
      );
    } else {
      // Read Arguments here
      const args = [];

      for (let i = 1; i <= actions[msg["action"]]["args"]; i++) {
        const key = `arg${i}`;
        if (key in msg) {
          args.push(msg[key]);
        }
      }

      let cmd = `node ${[actions[msg["action"]]["file"]]} ${args.join(' ')} ${msg["action"] !== "show_file"  ? `| ts '%d-%m-%Y %H:%M:%S' | tee -a /data/dash-logs/${msg.action}_${getFormattedDate()}.txt` : ''}`;
      // const child = spawn("node", [actions[msg["action"]]["file"], ...args, `| tee -a ./data/${msg.action}.txt`]);
      const child = spawn(cmd, { shell: true });

      child_processes[msg["action"]] = child;

      child.stdout.on("data", (data) => {
        setTimeout(() => {
          console.log(`child stdout: ${data.toString()}`);
          io.emit("action_logs", `${data.toString()}`);
        }, 1000);
      });

      child.stderr.on("data", (data) => {
        console.log(`child stderr: ${data.toString()}`);
        io.emit("action_logs", data.toString());
      });

      child.on("exit", function (code, signal) {
        console.log(
          "child process exited with " + `code ${code} and signal ${signal}`,
        );
        io.emit(
          "action_logs",
          "child process exited with " + `code ${code} and signal ${signal}`,
        );
        delete child_processes[msg["action"]];
      });
    }
  });

  socket.on("kill_request", (msg) => {
    console.log("kill_request: " + JSON.stringify(msg));

    if (msg["action"] in child_processes) {
      // child_processes[msg["action"]].kill("SIGINT");
      treeKill(child_processes[msg["action"]].pid, 'SIGTERM', (err) => {
        if (err) {
          console.log(`Error killing process: ${err.message}`);
        } else {
          console.log('Child process killed.');
        }
      });
    } else {
      console.log(`Cannot be killed because not running ${msg["action"]}`);
    }
  });
});

// Used in modules screen to autogenerate module screens

let combined_fns = Object.fromEntries(
  Object.entries(modules).map(([k, v]) => [
    k,
    {
      label: v.label,
      fns: Object.fromEntries(
        v["fns"].map((fn, index) => {
          let params = Object.fromEntries(
            new URLSearchParams(fn["url"].split("?")[1]),
          );
          const command = params["command"];
          delete params["command"];

          return [
            index.toString(),
            {
              button_label: fn["label"],
              args: params,
              base_string: fn["url"].split("?")[0] + `?command=${command}`,
            },
          ];
        }),
      ),
    },
  ]),
);

// Page render
app.get("/", (req, res) => {
  res.redirect("/actions");
});

app.get("/actions", (req, res) => {
  res.render("actions", { actions, modules });
});

app.get("/modules", (req, res) => {
  res.render("modules", { actions, modules, combined_fns });
});

app.get("/orders", (req, res) => {
  res.render("orders", { actions, modules });
});

// // Define a route to send the file
app.get('/download', (req, res) => {
  const filePath = path.join(`/data/dash-logs/${req.query.fileName}.${req.query.fileType}`);
  res.sendFile(filePath, (err) => {
    if (err) {
      console.error('Error sending file:', err);
      res.status(500).send('An error occurred while sending the file.');
    }
  });
});

// Endpoints which are meant to be used by frontend

app.post("/call_get_fn", async (req, res) => {
  console.log("/call_get_fn called with data", JSON.stringify(req.body));
  let url =
    combined_fns[req.body["module"]]["fns"][req.body["fn"]]["base_string"];

  for (variable in req.body["args"]) {
    url = url + "&" + variable + "=" + req.body["args"][variable];
  }

  console.log("url", url);

  try {
    const resp = await fetch(url, {
      signal: AbortSignal.timeout(2000),
    });
    io.emit(
      "module_logs",
      `${req.body["module"]} -> ${req.body["fn"]}: ${resp.status} ${resp.statusText}`,
    );
    console.log(
      `${req.body["module"]} -> ${req.body["fn"]}: ${resp.status} ${resp.statusText}`,
    );
  } catch (error) {
    io.emit(
      "module_logs",
      `${req.body["module"]} -> ${req.body["fn"]}: Fetch Timeout`,
    );
    console.log(`${req.body["module"]} -> ${req.body["fn"]}: Fetch Timeout`);
  }
  res.sendStatus(200);
});

function clearWebsockets() {
  const newSockets = [...websockets];
  websockets = [];
  for (let ws of newSockets) {
    try {
      ws.close();
    } catch (error) {
      console.log(`Websocket clear failed: ${ws}`);
    }
  }

  // websockets = initWebsockets(io);
}

app.post("/call_ping_fn", (req, res) => {
  pingURLs((module, status) => {
    io.emit("module_status", { module, status });
  });
  res.sendStatus(200);
});

app.post("/call_recipe_ws_fn", async (req, res) => {
  console.log(JSON.stringify(req.body));
  // check if websocket connected
  // if (ws.readyState == WebSocket.OPEN) {
  //   ws.send(JSON.stringify({ command: "recipe", params: req.body }));
  // } else {
  //   console.log("Not connected to main script websocket");
  //   io.emit("action_logs", "Not connected to main script websocket");
  // }

  console.log(req.body);

  // fetch call
  const url = `http://0.0.0.0:3001/recipe_to_local?pos=${req.body.speed}&cust=${req.body.cust}&lastCup=${req.body.lastCup}`;
  console.log(url);

  try {
    const res = await fetch(url);
  } catch (error) {
    io.emit("action_logs", `Local recipe send error: ${JSON.stringify(error)}`);

    console.log("Fetch error", error);
  } finally {
    res.sendStatus(200);
  }
});

app.post("/set_pusher_state_fn", async (req, res) => {
  // console.log(JSON.stringify(req.body));
  // if (ws.readyState == WebSocket.OPEN) {
  //   ws.send(JSON.stringify({ command: "pusher_state", params: req.body }));
  // } else {
  //   console.log("Not connected to main script websocket");
  //   io.emit("order_logs", "Not connected to main script websocket");
  // }

  try {
    const url = `http://192.168.0.97:3002/pusher_state?state=${req.body.value}`;
    const res = await fetch(url);
  } catch (error) {
    io.emit("order_logs", `Pusher state send error: ${JSON.stringify(error)}`);
    console.log("Pusher state send error", error);
  } finally {
    res.sendStatus(200);
  }
});

app.post("/set_machine_state_fn", async (req, res) => {
  console.log(JSON.stringify(req.body));
  // if (ws.readyState == WebSocket.OPEN) {
  //   ws.send(JSON.stringify({ command: "machine_state", params: req.body }));
  // } else {
  //   console.log("Not connected to main script websocket");
  //   io.emit("order_logs", "Not connected to main script websocket");
  // }

  try {
    const url = `http://192.168.0.97:3002/machine_state?state=${req.body.value}`;
    const res = await fetch(url);
  } catch (error) {
    io.emit("order_logs", `Machine state send error: ${JSON.stringify(error)}`);
    console.log("Machine state send error", error);
  } finally {
    res.sendStatus(200);
  }
});

// This is meant to be used by external script
app.post("/set_orders_from_main_script", (req, res) => {
  io.emit("order_data", JSON.stringify(req.body));
  res.sendStatus(200);
});
// also trigger request for orders when screen is shown

// Toggle websocket connection
app.post("/toggle-websocket-connection", async (req, res) => {
  // get state from the body
  try {
    const state = req.body.state;

    if (state) {
      websockets = await initWebsockets(io);
    } else {
      clearWebsockets();
    }
  } catch (error) {
    console.log(`error in Toggle`, error);
  } finally {
    res.sendStatus(200);
  }
});

server.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

( async() => {
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let cmd = `node ./section_scripts/new_script_24Dec2025.js | ts '%Y-%m-%d %H:%M:%S' | tee -a /data/dash-logs/new_script_24Dec2025_${getFormattedDate()}.txt`;
  const child = spawn(cmd, { shell: true });

  child_processes["new_script_24Dec2025"] = child;

  child.stdout.on("data", (data) => {
    setTimeout(() => {
      console.log(`child stdout: ${data.toString()}`);
      io.emit("action_logs", `${data.toString()}`);
    }, 1000);
  });

  child.stderr.on("data", (data) => {
    console.log(`child stderr: ${data.toString()}`);
    io.emit("action_logs", data.toString());
  });

  child.on("exit", function (code, signal) {
    console.log(
      "child process exited with " + `code ${code} and signal ${signal}`,
    );
    io.emit(
      "action_logs",
      "child process exited with " + `code ${code} and signal ${signal}`,
    );
    delete child_processes["new_script_24Dec2025"];
  });

  // await sleep(60000);
  // let cmd2 = `node ./section_scripts/simulate_tab.js | ts '%d-%m-%Y %H:%M:%S' | tee -a /data/dash-logs/simulate_tab_${getFormattedDate()}.txt`;
  // const child2 = spawn(cmd2, { shell: true });

  // child_processes["simulate_tab"] = child2;

  // child2.stdout.on("data", (data) => {
  //   setTimeout(() => {
  //     console.log(`child stdout: ${data.toString()}`);
  //     io.emit("action_logs", `${data.toString()}`);
  //   }, 1000);
  // });

  // child2.stderr.on("data", (data) => {
  //   console.log(`child stderr: ${data.toString()}`);
  //   io.emit("action_logs", data.toString());
  // });

  // child2.on("exit", function (code, signal) {
  //   console.log(
  //     "child process exited with " + `code ${code} and signal ${signal}`,
  //   );
  //   io.emit(
  //     "action_logs",
  //     "child process exited with " + `code ${code} and signal ${signal}`,
  //   );
  //   delete child_processes["simulate_tab"];
  // });

})();