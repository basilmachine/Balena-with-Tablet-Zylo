const { WebSocket } = require("ws");
const { modules } = require("./module_config");
const { setTimeout: setTimeoutAsync } = require("timers/promises");

// Wait For Message Object
const wait_for_message_fns = {};

// listener object
const listeners = {};

function initializeWS(url, io) {
  console.log(`WS ${url} is initializing`);

  const ws = new WebSocket(url);

  // Error handler
  ws.on("error", (err) => {
    console.log(err);
  });

  // Open handler
  ws.on("open", function open() {
    ws.send("hello");
    io.emit("module_logs", `WS ${url} connected`);
  });

  // Close handler
  ws.on("close", function close() {
    io.emit("module_logs", `WS ${url} disconnected`);
    console.log(`WS ${url} disconnected`);
  });

  // Message handler
  ws.on("message", function message(data) {
    io.emit("module_logs", `WS ${url} received: ${data.toString()}`);
    console.log("module_logs", `WS ${url} received: ${data.toString()}`);

    // Loop over each listener and call it
    for (let listener of listeners[url]) {
      listener(data.toString());
    }
  });
}

// Wait for message function
async function waitForMessage(message, timeoutMilliseconds, label) {
  return new Promise((resolve, reject) => {
    // Create timeout
    let timeoutId = setTimeout(() => {
      cleanup();
      reject(new Error(`${label}: Websocket timed out`));
    }, timeoutMilliseconds);

    // Cleanup function
    function cleanup() {
      clearTimeout(timeoutId);

      // Remove listener from listener object so that it doesn't get called again
      let index = listeners[url].indexOf(handleMessage);
      if (index !== -1) {
        listeners[url] = listeners[url].splice(index, 1);
      }
    }

    // Handle message
    function handleMessage(data) {
      console.log(`${label}: Promise got ${JSON.stringify(data)}.
      Message required: ${message}. Match: ${
        data ? data.startsWith(message) : "data is undefined"
      }`);

      const isSameMessage = data ? data.startsWith(message) : false;

      if (data && isSameMessage) {
        cleanup();
        resolve(data);
      } else {
        console.log(`${label}: Message is not same`);
        cleanup();
        reject(new Error(`${label}: Message is not same`));
      }
    }

    // Add listener to listener object
    listeners[url].push(handleMessage); // this is the listener function defined above in the message handler of the websocket object -> this will be called when a message is received
  });
}

// Wait for message factory
function waitForMessageFactory(url, io, label) {
  // Initialize listener for url
  listeners[url] = [];

  initializeWS(url, io);

  return waitForMessage;
}

// Init sockets
// Takes in an io object from socket.io
function initWebSockets(io) {
  // loop over each module and attach a function to module key
  for (let mod in modules) {
    wait_for_message_fns[mod] = waitForMessageFactory(
      modules[mod]["ws_url"],
      io,
      modules[mod]["label"],
    );
  }
}

async function fetchRequestToUrl(url, label) {
  return new Promise(async (resolve, reject) => {
    try {
      console.log("Making fetch request to", url);
      const res = await fetch(url, {
        signal: AbortSignal.timeout(12000),
      });

      resolve(res);
    } catch (error) {
      reject(new Error(`${label}: Can't reach to the websocket`));
    }
  });
}

async function pingModule(module, ping_url, message, broadcast, label) {
  return new Promise(async (resolve, reject) => {
    try {
      // Await timeout async for random time
      await setTimeoutAsync(1250 + Math.random() * 500 - 250);

      // Ping to the url
      const fetchResponse = await fetchRequestToUrl(ping_url, label);

      const waitForMessage = wait_for_message_fns[module];

      // Wait for message
      const websocketResponse = await waitForMessage(message, 20000, label);

      broadcast(module, 1);
      resolve(websocketResponse);
    } catch (error) {
      const err = error.message ?? "Something went wrong";
      console.log(err);
      reject(module);
    }
  });
}

async function pingModules(broadcast) {
  // Loop through each module and add a promise to the promise array
  const promiseArr = [];

  for (let module in modules) {
    const url = modules[module]["ping_url"];
    const message = modules[module]["ws_msg"];
    const label = modules[module]["label"];

    promiseArr.push(pingModule(module, url, message, broadcast, label));
  }

  // Wait for all promises to resolve
  Promise.allSettled(promiseArr);
}

module.exports = {
  initWebSockets,
  pingModules,
};
