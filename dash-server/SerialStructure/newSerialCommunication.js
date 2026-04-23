'use strict';
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const modules = require('../ModuleConfiguration/moduleConfiguration');
const rx = require("rxjs");
const fs = require('fs');

module.exports = class SerialPortHandler {
    constructor(name, section, options = {}) {
        this.section = section;
        this.name = name;
        this.portPath = `/dev/tty${name}`;
        this.baudRate = 115200;
        this.port = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = options.maxReconnectAttempts || 5;
        this.reconnectDelay = options.reconnectDelay || 5000;
        this.isConnected = false;
        this.subject = new rx.Subject();
        this.resources = modules[name];
        this.parser = null;
        
        // Serial port configuration with sane defaults
        this.portConfig = {
            path: this.portPath,
            baudRate: this.baudRate,
            autoOpen: false,
            highWaterMark: 1024 * 1024,
            dataBits: options.dataBits || 8,
            stopBits: options.stopBits || 1,
            parity: options.parity || 'none',
            rtscts: options.hardwareFlowControl || false
        };

        this.connect();
    }

    async connect() {
        try {
            // Check port existence before attempting to open
            await fs.promises.access(this.portPath, fs.constants.R_OK | fs.constants.W_OK);
            
            this.port = new SerialPort(this.portConfig);
            this.setupPortHandlers();
            
            // Use file locking to prevent multiple access
            await this.acquirePortLock();
            
            await new Promise((resolve, reject) => {
                this.port.open(err => {
                    if (err) return reject(err);
                    resolve();
                });
            });

            console.log(`${this.section} ${this.name} -> Serial port ${this.portPath} opened`);
            await this.initializePort();
        } catch (err) {
            this.handleConnectionError(err);
        }
    }

    async acquirePortLock() {
        try {
            this.lockFile = await fs.promises.open(`${this.portPath}.lock`, 'wx');
        } catch (err) {
            if (err.code === 'EEXIST') {
                throw new Error(`${this.section} ${this.name} -> Port ${this.portPath} is locked by another process`);
            }
            throw err;
        }
    }

    async initializePort() {
        try {
            await this.port.flush();
            this.isConnected = true;
            this.reconnectAttempts = 0;
            console.log(`${this.section} ${this.name} -> Port initialized and flushed`);
        } catch (err) {
            console.error(`${this.section} ${this.name} -> Initialization error: ${err.message}`);
            throw err;
        }
    }

    setupPortHandlers() {
        // Configure parser with error handling
        this.parser = this.port.pipe(
            new ReadlineParser({ 
                delimiter: '\r\n',
                encoding: 'utf8',
                includeDelimiter: false
            })
        );
        
        this.parser.on('data', data => {
            console.log(`${this.section} ${this.name} -> Received: ${data}`);
            if (this.validateData(data)) {
                this.subject.next(data.toString());
            }
        });

        this.port.on('error', err => {
            console.error(`${this.section} ${this.name} -> Error: ${err.message}`);
            this.handleDisconnect();
        });

        this.port.on('close', () => {
            console.log(`${this.section} ${this.name} -> Port closed`);
            this.handleDisconnect();
        });

        // Handle process exit gracefully
        process.on('exit', () => this.cleanup());
    }

    validateData(data) {
        // Add basic checksum validation example
        if (data.includes('|')) {
            const [message, checksum] = data.split('|');
            return this.simpleChecksum(message) === parseInt(checksum, 16);
        }
        return true; // Implement proper validation based on protocol
    }

    simpleChecksum(data) {
        return data.split('').reduce((acc, char) => acc ^ char.charCodeAt(0), 0);
    }

    async handleConnectionError(err) {
        console.error(`${this.section} ${this.name} -> Connection error: ${err.message}`);
        
        if (err.code === 'EACCES') {
            console.error(`${this.section} ${this.name} -> Permission denied. Add user to dialout group: sudo usermod -aG dialout $USER`);
        }

        this.isConnected = false;
        await this.cleanup();
        
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            await this.delayWithBackoff();
            this.reconnectAttempts++;
            console.log(`${this.section} ${this.name} -> Reconnecting (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
            await this.connect();
        } else {
            console.error(`${this.section} ${this.name} -> Max reconnect attempts reached`);
            this.subject.error(new Error(`${this.section} ${this.name} -> Max reconnect attempts reached`));
        }
    }

    async cleanup() {
        if (this.port?.isOpen) {
            await new Promise(resolve => this.port.close(resolve));
        }
        if (this.lockFile) {
            await this.lockFile.close();
            await fs.promises.unlink(`${this.portPath}.lock`);
        }
        this.port?.removeAllListeners();
    }

    async delayWithBackoff() {
        const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts);
        await new Promise(resolve => setTimeout(resolve, delay));
    }

    async writeData(data) {
        if (!this.port?.writable) {
            throw new Error(`${this.section} ${this.name} ->Port not writable`);
        }

        return new Promise((resolve, reject) => {
            this.port.write(data + '\n', async (err) => {
                if (err) {
                    console.error(`${this.section} ${this.name} -> Write error: ${err.message}`);
                    await this.handleDisconnect();
                    reject(err);
                    return;
                }
                
                // Wait until all data is flushed to hardware
                this.port.drain(err => {
                    if (err) reject(err);
                    else {
                        console.log(`${this.section} ${this.name} -> Sent: ${data}`);
                        resolve();
                    }
                });
            });
        });
    }

    waitForMessage(pattern, timeout = 5000) {
        return rx.firstValueFrom(
            this.subject.pipe(
                rx.filter(data => data.includes(pattern)),
                rx.timeout({
                    each: timeout,
                    with: () => rx.throwError(() => 
                        new Error(`${this.section} ${this.name} -> Timeout waiting for ${pattern}`)
                    )
                }),
                rx.take(1)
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
                return { response_name: "Serial Write Error Occured", response_reason: wres };
            }

            console.log(`${this.section} ${this.name}  -> ${fCmd.command} Wait For Promise`);
            wres = await promise;
            console.log(`${this.section} ${this.name}  -> ${fCmd.command} Promise Value is ${wres}`);
            console.log(`${this.section} ${this.name}  -> ${fCmd.command} Promise waiting Done`);

            if (wres === "Promise Error") {
                if (cmd_resources.promise_retry === false) {
                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} Serial Receving Error Occured`);
                    return { response_name: "Promise Error Occured", response_reason: "Promise Error" };
                } else if (i === 1) {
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
                    return { response_name: "Promise Error Occured", response_reason: "Promise Error" };
                }
            } else if (cmd_resources.service_retry) {
                for (let k = 0; k < cmd_resources.responses.length; k++) {
                    if (k == 0 && wres.indexOf(cmd_resources.responses[k]) !== -1) {
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} Command Completed`);
                        return { response_name: "Command Completed", response_reason: wres };
                    } else if (wres.indexOf(cmd_resources.responses[k]) !== -1 && k !== 0) {
                        if (i === 3) {
                            console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Error Occured, Exiting`);
                            return { response_name: "Command Incomplete", response_reason: wres };
                        }
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Error Occured, Retrying`);
                        break;
                    } else if (k === cmd_resources.responses.length - 1 && wres.indexOf(cmd_resources.responses[k]) === -1) {
                        if (cmd_resources.critical_retry === true) {
                            try {
                                if (cmd_resources.critical_retry_command.hasOwnProperty(wres)) {
                                    console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Critical Error Occured Exiting`);
                                    return { response_name: "Critical Error Occured", response_reason: wres };
                                }
                            } catch (e) {
                                console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Critical Unknown Error Occured Exiting`);
                                return { response_name: "Critical Unknown Error Occured", response_reason: wres };
                            }
                        } else if (i === 3) {
                            console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Unknown Error Occured Exiting`);
                            return { response_name: "Unknown Error Occured", response_reason: wres };
                        }
                        console.log(`${this.section} ${this.name}  -> ${fCmd.command} ${wres} Unknown Error Occured Retrying`);
                        break;
                    }
                }
            } else if (cmd_resources.service_retry === false) {
                console.log(`${this.section} ${this.name}  -> ${fCmd.command} Command Completed`);
                return { response_name: "Command Completed", response_reason: wres };
            }
        }

        return { response_name: "Unknown Error Occured", response_reason: wres };
    }

    async combine_commands(cmd) {
        let local_resources = this.resources[cmd.command];
        if (local_resources.critical_retry === true && local_resources.service_retry === true) {
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Start`);
            let res = await this.services(cmd);
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Response ${res.response_name} ${res.response_reason}`);
            if (res.response_name === "Critical Error Occured") {
                console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Critical Error Occured Retrying with ${local_resources.critical_retry_command[res.response_reason]}`);
                for (let i = 0; i < local_resources.critical_retry_command[res.response_reason].length; i++) {
                    let res2 = await this.services(local_resources.critical_retry_command[res.response_reason][i]);
                    console.log(`${this.section} ${this.name}  -> ${cmd.command} Critical Task Command Critical Error Occured Retry Response ${JSON.stringify(res2)} ${res2.response_reason}`);
                    if (res2.response_name !== "Command Completed") {
                        return "Error";
                    }
                }
                return "Done";
            } else {
                return "Error";
            }
        } else if (local_resources.service_retry === true && local_resources.critical_retry === false) {
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Service Task Command Start`);
            let res = await this.services(cmd);
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Service Task Command Response ${JSON.stringify(res)}`);
            if (res.response_name !== "Command Completed") {
                return "Error";
            } else {
                return "Done";
            }
        } else if (local_resources.service_retry === false && local_resources.critical_retry === false) {
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Promise Task Command Start`);
            let res = await this.services(cmd);
            console.log(`${this.section} ${this.name}  -> ${cmd.command} Promise Task Command Response ${JSON.stringify(res)}`);
            if (res.response_name !== "Command Completed") {
                return "Error";
            } else {
                return res.response_reason;
            }
        }
    }
}