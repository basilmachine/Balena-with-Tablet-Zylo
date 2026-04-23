const { WebSocket } = require("ws");
const { setTimeout: setTimeoutAsync } = require("timers/promises");
const { modules } = require("./module_config");

let listeners = {};

const waitForMessageFactory = (url, io, label) => {
  listeners[url] = [];

  const initWS = (url, io) => {
    console.log(`WS ${url} connecting`);
    const ws = new WebSocket(url);
    ws.on("error", (err) => {
      console.log(err);
    });
    ws.on("open", function open() {
      ws.send("hello");
      io.emit("module_logs", `WS ${url} connected`);
      // console.log(`WS ${url} connected`);
    });
    ws.on("close", function close() {
      // TODO - manage state outside?
      io.emit("module_logs", `WS ${url} disconnected`);
      console.log(`WS ${url} disconnected`);
      // setTimeout(initWS, 2000);
    });

    ws.on("message", function message(data) {
      // io.emit(
      //   "module_logs",
      //   `${label} at WS ${url} received: ${data.toString()}`,
      // );
      io.emit(
          "module_logs",
          `${data.toString()}`,
        );
      // console.log("module_logs", `WS ${url} received: ${data.toString()}`);
      console.log(`${data.toString()}`);

      for (let listener of listeners[url]) {
        listener(data.toString());
      }
    });

    return ws;
  };

  const websocket = initWS(url, io);

  const waitForMessage = (message, timeoutMilliseconds) => {
    return new Promise((resolve, reject) => {
      let timeoutId;
      const cleanup = () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          return;
        }

        let index = listeners[url].indexOf(handleMessage);
        if (index !== -1) {
          listeners[url] = listeners[url].splice(index, 1);
        }
      };

      const handleMessage = (data) => {
        console.log(
          `Promise got ${JSON.stringify(data)}. Message: ${message}. Match: ${
            data ? data.startsWith(message) : "data is undefined"
          }`,
        );

        console.log("Send to client");

        // if (data && data.startsWith(message)) {
          if (data && data.indexOf(message) !== -1) {
          // Removed msg validation
          console.log("Send to client Success");
          cleanup();

          console.log("Send to client Success resolve");
          console.log(
            "Before Sending to client Success resolve data",
            `${JSON.stringify(data)}`,
          );
          resolve(data);
          console.log(
            "After Sending to client Success resolve data",
            `${JSON.stringify(data)}`,
          );

          return;
        }
      };

      listeners[url].push(handleMessage);

      if (timeoutMilliseconds !== undefined) {
        timeoutId = setTimeout(() => {
          console.log("Send to client Timeout");
          cleanup();
          resolve("ERROR");
        }, timeoutMilliseconds);
      }
    });
  };
  return {
    waitForMessage,
    websocket,
  };
};

const wait_for_message_fns = {};

const initWebsockets = (io) => {
  const websockets = [];

  for (let mod in modules) {
    // Get websockets and add to websockets array for cleanup
    const { websocket, waitForMessage } = waitForMessageFactory(
      modules[mod]["ws_url"],
      io,
      modules[mod]["label"],
    );

    websockets.push(websocket);
    wait_for_message_fns[mod] = waitForMessage;

    // wait_for_message_fns[mod] = waitForMessageFactory(
    //   modules[mod]["ws_url"],
    //   io,
    //   modules[mod]["label"],
    // );
  }

  return websockets;
};

const pingURLs = async (broadcast_callback) => {
  const ping = async (module_id, ping_url, message) => {
    await setTimeoutAsync(1250 + Math.random() * 500 - 250);
    try {
      promise = wait_for_message_fns[module_id](message, 20000);
      console.log(`${module_id} Fetching ${ping_url}`);
      try {
        await fetch(ping_url, {
          signal: AbortSignal.timeout(12000), // Should be less than websocket timeout response
        });
      } catch (error) {
        console.log(`${module_id} Fetch Failed: ${error.message}`);
        console.log(`${module_id} Fetch Failed`);
        broadcast_callback(module_id, 0);

        throw "Fetch Failed";
      }
      console.log(`${module_id} Fetch Crossed. Waiting for Websocket`);
      // Need to make sure this await is trigerred otherwise script dies
      // To do this, we need to make sure fetch timeout is given and is reasonably smaller than websocket timeout
      const response = await promise;
      console.log(`${module_id} Websocket Response is: ${response}`);
      if (response == "ERROR") {
        console.log(`${module_id} Websocket Timed Out`);
        broadcast_callback(module_id, 0);
      } else {
        broadcast_callback(module_id, 1);
      }
    } catch (error) {
      console.log("Error in Fetch");
    }
  };

  // Todo - make this parallel using Promise.all with a proper error handling
  for (let mod in modules) {
    ping(mod, modules[mod]["ping_url"], modules[mod]["ws_msg"]);
  }
};

module.exports = { initWebsockets, pingURLs };
