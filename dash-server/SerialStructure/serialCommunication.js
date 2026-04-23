'use strict';
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const modules = require('../ModuleConfiguration/moduleConfiguration');
const rx = require("rxjs");
const { response } = require('express');

module.exports = class SerialPortHandler {
    constructor(name, baudRate, section, ws = null) {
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
        this.webSocket = ws;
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
            autoOpen: false,
            highWaterMark: 1024*1024,
            dataBits: 8,
            stopBits: 1,
            parity: 'none',
            rtscts: false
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
                // this.handleDisconnect();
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
            this.handleDisconnect();
        });

        parser.on('data', (data) => {
            console.log(`${this.section} ${this.name}  -> Received: ${data}`);
            // if (data.indexOf(`{${this.name},`) !== -1) {
            this.subject.next(data.toString());
            try {
                this.webSocket(`${this.name} -> ${data}`);
            } catch (e) {
                console.log();
            }
            // }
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
            setTimeout(() => {
                this.connect();
            }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
        }
    }

    writeData(data) {
        return new Promise(async (resolve, reject) => {
            for (let i = 0; i <= 3; i++) {
                if (this.port && this.isConnected) {
                    this.port.write(data + '\n', (err) => {
                        if (err) {
                            console.log(`${this.section} ${this.name}  -> Write error: ${err.message}`);
                        } else {
                            console.log(`${this.section} ${this.name}  -> Sent: ${data}`);
                        }
                    });
                    resolve(1);
                    break;
                } else {
                    if (i === 3) {
                        console.log(`${this.section} ${this.name}  -> Cannot write - port not connected`);
                        reject(-1);
                    }
                    // this.handleDisconnect();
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
        for (let i = 1; i <= 4; i++) {
            let promise = this.waitForMessage(cmd_resources.sw_promise, cmd_resources.wait_time);

            try {
                let res = await this.writeData(JSON.stringify(fCmd));
                if (res === 1) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Serial Write Command Done`);
                }
            } catch (e) {
                console.log(`${this.section} ${this.name}  -> ${fCmd.command} Serial Write Command Error`);
                console.log(`${this.section} ${this.name}  -> ${fCmd.command} Serial Write Error: ${e.message}`);
                return { response_name: "Serial Write Error Occured", response_reason: wres };
            }

            console.log(`${this.section} ${this.name}  -> ${fCmd.command} Wait For Promise`);
            wres = await promise;
            console.log(`${this.section} ${this.name}  -> ${fCmd.command} Promise Value is ${wres}`);
            console.log(`${this.section} ${this.name}  -> ${fCmd.command} Promise waiting Done`);

            if (wres === "Promise Error") {
                if (cmd_resources.promise_retry === false) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Serial Receving Error Occured`);
                    return { response_name: "Critical Error Occured", response_reason: "Promise Error" };
                } 
                else if (i === 1) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Retrying with Serial Reconnection`);
                    // this.isConnected = false;
                    continue;
                }
                else if (i === 2) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Retrying with Serial Reconnection`);
                    // this.isConnected = false;
                    continue;
                }
                else if (i === 3) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Retrying with Serial Reconnection`);
                    // this.isConnected = false;
                    continue;
                }
                else if (i === 4) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Serial Receving Error Occured`);
                    return { response_name: "Promise Error Occured", response_reason: "Promise Error" };
                }
            } else if (cmd_resources.service_retry === true) {
                // for (let k = 0; k < cmd_resources.responses.length; k++) {
                //     if (k == 0 && wres.indexOf(cmd_resources.responses[k]) !== -1) {
                //         console.log(`${this.section} ${this.name}  -> ${fCmd.command} Command Completed`);
                //         return { response_name: "Command Completed", response_reason: wres };
                //     } else if (wres.indexOf(cmd_resources.responses[k]) !== -1 && k !== 0) {
                //         if (i === 3) {
                //             console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Error Occured, Exiting`);
                //             return { response_name: "Command Incomplete", response_reason: wres };
                //         }
                //         console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Error Occured, Retrying`);
                //         break;
                //     } else if (k === cmd_resources.responses.length - 1 && wres.indexOf(cmd_resources.responses[k]) === -1) {
                //         if (cmd_resources.critical_retry === true) {
                //             try {
                //                 if (cmd_resources.critical_retry_command.hasOwnProperty(wres)) {
                //                     console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Critical Error Occured Exiting`);
                //                     return { response_name: "Critical Error Occured", response_reason: wres };
                //                 }
                //             } catch (e) {
                //                 console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Critical Unknown Error Occured Exiting`);
                //                 return { response_name: "Critical Unknown Error Occured", response_reason: wres };
                //             }
                //         } else if (i === 3) {
                //             console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Unknown Error Occured Exiting`);
                //             return { response_name: "Unknown Error Occured", response_reason: wres };
                //         }
                //         console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Unknown Error Occured Retrying`);
                //         break;
                //     }
                // }
                if (cmd_resources.critical_retry === true) {
                    let crictical_response = Object.keys(cmd_resources.critical_retry_command);
                    let idx = crictical_response.findIndex(res => {
                        if (wres.indexOf(res) !== -1) {
                            return true;
                        }
                    });
                    if (idx !== -1) {
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Critical Error Occured Exiting`);
                        return { response_name: "Critical Error Occured", response_reason: crictical_response[idx] };
                    }

                }

                let responses = cmd_resources.responses;
                let index = responses.findIndex(res => {
                    if (wres.indexOf(res) !== -1) {
                        return true;
                    }
                });
                if (index === 0) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Command Completed`);
                    return { response_name: "Command Completed", response_reason: wres };
                } else if (index !== -1) {
                    if (i === 4) {
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Error Occured, Exiting`);
                        return { response_name: "Command Incomplete", response_reason: wres };
                    }
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Error Occured, Retrying`);
                    continue;
                } else {
                    if (i === 4) {
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Unknown Error Occured, Exiting`);
                        return { response_name: "Unknown Error Occured", response_reason: wres };
                    }
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Unknown Error Occured Retrying`);
                    continue;
                }
            } else if (cmd_resources.service_retry === false) {
                console.log(`${this.section} ${this.name}  -> ${fCmd.command} Command Completed`);
                return { response_name: "Command Completed", response_reason: wres };
            }
        }

        return { response_name: "Unknown Error Occured", response_reason: wres };
    }

    async combine_commands2(cmd) {
        let local_resources = this.resources[cmd.command];
        if (local_resources.critical_retry === true) {
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Start`);
            let res = await this.services(cmd);
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Response ${res.response_name} ${res.response_reason}`);
            if (res.response_name === "Critical Error Occured" || Object.keys(local_resources.critical_retry_command).includes(res.response_reason)) {
                console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Critical Error Occured Retrying with ${local_resources.critical_retry_command[res.response_reason]}`);
                for (let i = 0; i < local_resources.critical_retry_command[res.response_reason].length; i++) {
                    let res2 = await this.services(local_resources.critical_retry_command[res.response_reason][i]);
                    console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Critical Error Occured Retry Response ${JSON.stringify(res2)} ${res2.response_reason}`);
                    if (res2.response_name !== "Command Completed") {
                        return "Error";
                    }
                }
                return "Done";
            } else if (res.response_name === "Critical Unknown Error Occured") {
                return "Error";
            } else if (res.response_name === "Command Incomplete") {
                return "Error";
            } else if (res.response_name === "Unknown Error Occured") {
                return "Error";
            }else if (res.response_name === "Promise Error Occured") {
                return "Error";
            } else if (res.response_name === "Command Completed") {
                return "Done";
            } else if (res.response_name === "Serial Write Error Occured") {
                return "Done";
            } else {
                return "Error";
            }
        } else if (local_resources.critical_retry === false) {
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Service Task Command Start`);
            let res = await this.services(cmd);
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Service Task Command Response ${JSON.stringify(res)}`);
            if (res.response_name !== "Command Completed") {
                return "Error";
            } else {
                return "Done";
            }
        }
    }

    async combine_commands(cmd, timeout = null) {
        let local_resources = this.resources[cmd.command];
        if (local_resources.critical_retry === true) {
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Start`);
            let res = await this.services(cmd);
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Response ${res.response_name} ${res.response_reason}`);
            if (res.response_name === "Critical Error Occured") {
                console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Critical Error Occured Retrying with ${local_resources.critical_retry_command[res.response_reason]}`);
                for (let i = 0; i < local_resources.critical_retry_command[res.response_reason].length; i++) {
                    let res2 = await this.services(local_resources.critical_retry_command[res.response_reason][i]);
                    console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Critical Error Occured Retry Response ${JSON.stringify(res2)} ${res2.response_reason}`);
                    if (res2.response_name !== "Command Completed") {
                        return { result: "Error", name: res2.response_name, module: this.name, response_reason: res.response_reason };
                    }
                }
                return { result: "Done", name: res.response_name, module: this.name, response_reason: res.response_reason };
            } else if (res.response_name === "Critical Unknown Error Occured") {
                return { result: "Error", name: res.response_name, module: this.name, response_reason: res.response_reason };
            } else if (res.response_name === "Command Incomplete") {
                return { result: "Error", name: res.response_name, module: this.name, response_reason: res.response_reason };
            } else if (res.response_name === "Unknown Error Occured") {
                return { result: "Error", name: res.response_name, module: this.name, response_reason: res.response_reason };
            }else if (res.response_name === "Promise Error Occured") {
                return { result: "Error", name: res.response_name, module: this.name, response_reason: res.response_reason };
            } else if (res.response_name === "Command Completed") {
                return { result: "Done", name: res.response_name, module: this.name, response_reason: res.response_reason };
            } else if (res.response_name === "Serial Write Error Occured") {
                return { result: "Error", name: res.response_name, module: this.name, response_reason: res.response_reason };
            } else {
                return { result: "Error", name: res.response_name, module: this.name, response_reason: res.response_reason };
            }
        } else if (local_resources.critical_retry === false) {
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Service Task Command Start`);
            let res = await this.services(cmd);
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Service Task Command Response ${JSON.stringify(res)}`);
            if (res.response_name !== "Command Completed") {
                return { result: "Error", name: res.response_name, module: this.name, response_reason: res.response_reason };
            } else {
                return { result: "Done", name: res.response_name, module: this.name, response_reason: res.response_reason };
            }
        }
    }
}