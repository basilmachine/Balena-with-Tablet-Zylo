'use strict';
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const modules = require('../ModuleConfiguration/moduleConfiguration');
const rx = require("rxjs");

module.exports = class SerialPortHandler {
    constructor(name, baudRate, section, ws) {
        this.webSocket = ws;
        this.section = section;
        this.name = name;
        this.portPath = `/dev/tty${name}`;
        this.baudRate = baudRate;
        this.port = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 3;
        this.reconnectDelay = 5000;
        this.isConnected = false;
        this.subject = new rx.Subject();
        this.resources = modules[name];
        this.connect();
    }

    sleep(ms) {
        return new Promise((resolve) => {
            setTimeout(resolve, ms);
        });
    }

    connect() {
        this.port = new SerialPort({
            path: this.portPath,
            baudRate: this.baudRate,
            autoOpen: false
        });

        // Set up parser
        const parser = this.port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

        // Event handlers
        this.port.on('open', async () => {
            console.log(`${this.section} ${this.name}  -> Serial port ${this.portPath} opened`);

            try {
                this.port.flush();
                this.port.drain();
                console.log(`${this.section} ${this.name}  -> Port initialized and flushed`);
                this.isConnected = true;
                this.reconnectAttempts = 0;
            } catch (err) {
                console.error(`${this.section} ${this.name}  -> Initialization error: ${err.message}`);
                this.handleDisconnect();
            }
        });

        this.port.on('error', (err) => {
            console.error(`${this.section} ${this.name}  -> Error: ${err.message}`);
            this.isConnected = false;
            // this.handleDisconnect();
        });

        this.port.on('close', () => {
            console.log(`${this.section} ${this.name}  -> Port closed`);
            this.isConnected = false;
            // this.handleDisconnect();
        });

        parser.on('data', (data) => {
            console.log(`${this.section} ${this.name}  -> Received: ${data}`);
            this.webSocket(`${this.section} ${this.name}  -> ${data}`);
        });

        // Attempt to open the port
        this.port.open((err) => {
            if (err) {
                console.error(`${this.section} ${this.name}  -> Error opening port: ${err.message}`);
                this.isConnected = false;
                // this.handleDisconnect();
            }
        });
    }

    handleDisconnect() {
        if (this.isConnected) {
            this.isConnected = false;
            this.port.removeAllListeners();
            this.port.close();
            this.reconnect();
        } else if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.port.close();
            this.reconnect();
        } else {
            console.error(`${this.section} ${this.name}  -> Max reconnect attempts reached. Giving up.`);
        }
    }

    reconnect() {
        this.reconnectAttempts++;
        console.log(`${this.section} ${this.name}  -> Attempting reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

        if (this.reconnectAttempts <= this.maxReconnectAttempts) {
            // setTimeout(() => {
            this.connect();
            // }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
        }
    }

    writeData(data) {
        return new Promise(async (resolve, reject) => {
            for (let i = 0; i <= 3; i++) {
                if (this.port && this.isConnected) {
                    this.port.write(data + '\n', (err) => {
                        if (err && i === 3) {
                            console.log(`${this.section} ${this.name}  -> Write error: ${err.message}`);
                        } else {
                            console.log(`${this.section} ${this.name}  -> Sent: ${JSON.stringify(data)}`);
                        }
                    });
                    resolve(1);
                    break;
                } else {
                    if (i === 3) {
                        console.log(`${this.section} ${this.name}  -> Cannot write - port not connected`);
                        reject(-1);
                    }
                    this.handleDisconnect();
                    let start = Date.now();
                    while (true) {
                        if (this.isConnected && Date.now() - start < 5000) {
                            break;
                        }
                        await this.sleep(1);
                    }
                }
            }
        });
    }

    waitForMessage(message, timeoutMilliseconds) {
        return rx.firstValueFrom(
            rx.merge(
                this.subject.pipe(
                    rx.filter((t) => {
                        if (t.indexOf(message) !== -1) {
                            return t;
                        }
                    })
                ),
                timeoutMilliseconds === undefined
                    ? rx.NEVER
                    : rx.timer(timeoutMilliseconds).pipe(
                        rx.map(() => {
                            console.log(`${this.section} ${this.name}  -> ${message} Port Promise Timeout`);
                            return "Promise Error";
                        })
                    )
            )
        );
    }

    async services(fCmd) {
        let cmd_resources = this.resources[fCmd.command];
        console.log(`${this.section} ${this.name}  -> ${fCmd.command} Command Start`);
        let wres;
        for (let i = 1; i <= 3; i++) {
            let promise = this.waitForMessage(cmd_resources.sw_promise, cmd_resources.wait_time);

            try {
                let res = await this.writeData(JSON.stringify(fCmd));
                if (res === 1) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Serial Write Command Done`);
                }
            } catch (e) {
                console.log(`${this.section} ${this.name}  -> ${fCmd.command} Serial Write Command Error`);
                console.log(`${this.section} ${this.name}  -> ${fCmd.command} Serial Write Error: ${e.message}`);
                return "Serial Write Error Occured";
            }

            console.log(`${this.section} ${this.name}  -> ${fCmd.command} Wait For Promise`);
            wres = await promise;
            console.log(`${this.section} ${this.name}  -> ${fCmd.command} Promise Value is ${wres}`);
            console.log(`${this.section} ${this.name}  -> ${fCmd.command} Promise waiting Done`);

            if (wres === "Promise Error") {
                if (i === 1) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Retrying without Serial Reconnection`);
                    continue;
                }
                else if (i === 2) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Retrying with Serial Reconnection`);
                    this.isConnected = false;
                    continue;
                }
                else if (i === 3) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Serial Receving Error Occured`);
                    return "Promise Error Occured";
                }
            } else if (cmd_resources.service_retry) {
                for (let k = 0; k < cmd_resources.responses.length; k++) {
                    if (k == 0 && wres.indexOf(cmd_resources.responses[k]) !== -1) {
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} Command Completed`);
                        return "Command Completed";
                    } else if (wres.indexOf(cmd_resources.responses[k]) !== -1 && k !== 0) {
                        if (i === 3) {
                            console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Error Occured, Exiting`);
                            return `Command Incomplete -> ${wres}`;
                        }
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Error Occured, Retrying`);
                        break;
                    } else if (k === cmd_resources.responses.length - 1 && wres.indexOf(cmd_resources.responses[k]) === -1) {
                        if (i === 3) {
                            console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Unknown Error Occured Exiting`);
                            return `Unknown Error Occured -> ${wres}`;
                        }
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Unknown Error Occured Retrying`);
                        break;
                    }
                }
            } else if (cmd_resources.service_retry === false) {
                console.log(`${this.section} ${this.name}  -> ${fCmd.command} Command Completed`);
                return wres;
            }
        }

        return `Unknown Error Occured -> ${wres}`;
    }
}