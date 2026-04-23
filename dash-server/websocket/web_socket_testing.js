`use strict`;

const { WebSocket } = require("ws");
const rx = require("rxjs");

const waitForMessageFactory = (url, name, obj) => {
    let ws = null;
    obj[name] = 0;
    const subject = new rx.Subject();

    const new_websocket_connect = () => {
        ws = new WebSocket(url);

        ws.on("error", console.log);

        ws.on("open", async function () {
            console.log(`WS ${url} ${name} connected`);
            obj[name] = 1;
        });

        ws.on("close", async function close() {
            console.log(`WS ${url} ${name} disconnected`);
            obj[name] = 0;
        });

        ws.on("message", async function message(data) {
            console.log(`WS ${url} ${name} received: ${data}`);
            subject.next(data.toString());
        });
    };

    new_websocket_connect();
    
    const connectWebSocket = () => {
        ws.close();
        new_websocket_connect();
    } 

    const waitForMessage = (message, timeoutMilliseconds) =>
        rx.firstValueFrom(
            rx.merge(
                subject.pipe(
                    rx.filter((t) => {
                        return t.startsWith(message);
                    })
                ),
                timeoutMilliseconds === undefined
                    ? rx.NEVER
                    : rx.timer(timeoutMilliseconds).pipe(
                        rx.map(() => {
                            console.log(`${name} WebSocket Promise Timeout`);
                            return 404;
                        })
                    )
            )
        );

    return { waitForMessage, connectWebSocket };
};

module.exports = waitForMessageFactory;
