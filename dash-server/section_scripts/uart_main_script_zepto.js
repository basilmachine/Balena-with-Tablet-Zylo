"use strict";

const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const axios = require("axios");
const express = require('express');
const WebSocket = require("ws");
const app = express();
const { spawn } = require("child_process");
const waitForValueChange = require("../modules_connect/modules_connect");
const { waitForMessageWS, wss } = require("../websocket/web_socket_server");
const SerialPortHandler = require('../SerialStructure/serialCommunication');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const wsSend = (event, data) => {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ event, data }));
        }
    });
}

function check_res(res, err_msg) {
    if (res === "Error") {
        console.log("Exiting");
        console.log(`${JSON.stringify(res)}`);
        wsSend("error_logs", { message: `${JSON.stringify(res)}` });
        throw new Error(`${JSON.stringify(res)}`);
    }
}

let connected = { flag: 0 };
let connected_devices = {};
let connected_devicesObj = new Proxy(connected_devices, {
    set(obj, key, val) {
        obj[key] = val;
        console.log(obj);
        let hhh = Object.keys(connected_devices);
        connected.flag = 0;
        for (let i = 0; i < hhh.length; i++) {
            if (obj[hhh[i]] === 1) {
                connected.flag++;
            }
        }
    }
});

const refx1 = new SerialPortHandler('REF1', 115200, 'Connecting', wsSend); // Replace with your port
const refx2 = new SerialPortHandler('REF2', 115200, 'Connecting', wsSend); // Replace with your port
const l1 = new SerialPortHandler('L1', 115200, "Connecting", wsSend); // Replace with your port
const l2 = new SerialPortHandler('L2', 115200, "Connecting", wsSend); // Replace with your port
const l3 = new SerialPortHandler('L3', 115200, "Connecting", wsSend); // Replace with your port
const l4 = new SerialPortHandler('L4', 115200, "Connecting", wsSend); // Replace with your port
const l5 = new SerialPortHandler('L5', 115200, "Connecting", wsSend); // Replace with your port
const l6 = new SerialPortHandler('L6', 115200, "Connecting", wsSend); // Replace with your port
const bg1 = new SerialPortHandler('B1', 115200, "Connecting", wsSend); // Replace with your port
const bg2 = new SerialPortHandler('B2', 115200, "Connecting", wsSend); // Replace with your port
const bc1 = new SerialPortHandler('C1', 115200, "Connecting", wsSend); // Replace with your port
const bc2 = new SerialPortHandler('C2', 115200, "Connecting", wsSend); // Replace with your port
const led = new SerialPortHandler('LED', 115200, "Connecting", wsSend); // Replace with your port

let choose = {
    section1: false,
    section2: false
};

let sendToSheet = {
    flag: false,
    data: [],
    deviceName: ""
};

let machineTask = {
    task: "",
    flag: false
};

let machineStatus = {
    section1: false,
    section2: false,
    get default() {
        return (this.section1 || this.section2);
    }
}

let machineOrders = {
    section1: "",
    section2: "",
    stage1: "Clear",
    stage2: "Clear"
}

let liquidPlatform = {
    flag: false
}

let section1 = {
    flag: false
}

let section2 = {
    flag: false
}

app.get('/middleware/:module', async (req, res) => {
    const port = req.params.module;
    const data = JSON.stringify(req.query);
    let response = '';
    switch (port) {
        case 'REF1':
            response = await refx1.writeData(data);
            break;
        case 'REF2':
            response = await refx2.writeData(data);
            break;
        case 'L1':
            response = await l1.writeData(data);
            break;
        case 'L4':
            response = await l4.writeData(data);
            break;
        case 'L6':
            response = await l6.writeData(data);
            break;
        case 'B1':
            response = await bg1.writeData(data);
            break;
        case 'B2':
            response = await bg2.writeData(data);
            break;
        case 'C1':
            response = await bc1.writeData(data);
            break;
        case 'C2':
            response = await bc2.writeData(data);
            break;
        case 'LED':
            response = await led.writeData(data);
            break;
        case 'close':
            refx1.port.close();
            refx2.port.close();
            l1.port.close();
            l4.port.close();
            l6.port.close();
            bg1.port.close();
            bg2.port.close();
            bc1.port.close();
            bc2.port.close();
            response = 'All ports closed';
            break;
        case 'open':
            refx1.port.open();
            refx2.port.open();
            l1.port.open();
            l4.port.open();
            l6.port.open();
            bg1.port.open();
            bg2.port.open();
            bc1.port.open();
            bc2.port.open();
            response = 'All ports opened';
            break;
        default:
            response = 'Invalid port';
            break;
    }
    res.sendStatus(200);
});

app.get('/machineStatus', async (req, res) => {
    if (machineOrders.section1 !== "" || machineOrders.section2 !== "") {
        wsSend("error_logs", { message: "Machine is Busy." });
        console.log(`"error_logs", { message: "Machine is Busy." }`);
        res.status(200).send('OK');
    } else {
        machineStatus.section1 = false;
        machineOrders.section1 = "";
        section1.flag = false;
        machineStatus.section2 = false;
        machineOrders.section2 = "";
        section2.flag = false;
        liquidPlatform.flag = false;
        await led.combine_commands({ command: "set_color", station: "1", color: "2" });
        await sleep(2000);
        await led.combine_commands({ command: "set_color", station: "2", color: "2" });
        await sleep(2000);
        console.log(machineStatus, machineOrders, section1, section2, liquidPlatform);
        res.status(200).send('OK');
    }
});

app.get('/getUserId', async (req, res) => {
    console.log('Check User ID');
    res.status(200).send(process.env.Client);
});

app.get('/all_tube_priming', async (req, res) => {
    if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "" && machineStatus.section1 === true && machineStatus.section2 === true) {
        machineTask.task = "All Tube Priming";
        machineTask.flag = true;
        res.status(200).send("OK");
    } else if (machineTask.flag === true) {
        wsSend("error_logs", { message: "Machine Busy" });
        console.log(`"error_logs", { message: "Machine Busy" }`);
        res.status(200).send("OK");
    } else if (machineStatus.section1 === false && machineStatus.section2 === false) {
        wsSend("error_logs", { message: "Machine is Inactive" });
        console.log(`"error_logs", { message: "Machine is Inactive" }`);
        res.status(200).send("OK");
    } else if (machineOrders.section1 !== "" || machineOrders.section2 !== "") {
        wsSend("error_logs", { message: "Machine is Busy" });
        console.log(`"error_logs", { message: "Machine is Busy" }`);
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Unknown Error" });
        console.log(`"error_logs", { message: "Unknown Error" }`);
        res.status(200).send("OK");
    }
});

app.get('/all_tube_cleaning', async (req, res) => {
    if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
        machineTask.task = "All Tube Cleaning";
        machineTask.flag = true;
        res.status(200).send("OK");
    } else if (machineTask.flag === true) {
        wsSend("error_logs", { message: "Machine Busy" });
        console.log(`"error_logs", { message: "Machine Busy" }`);
        res.status(200).send("OK");
    } else if (machineOrders.section1 !== "" || machineOrders.section2 !== "") {
        wsSend("error_logs", { message: "Machine is Busy" });
        console.log(`"error_logs", { message: "Machine is Busy" }`);
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Unknown Error" });
        console.log(`"error_logs", { message: "Unknown Error" }`);
        res.status(200).send("OK");
    }
});

app.get('/refxClean', async (req, res) => {
    if (machineOrders.section1 !== "" || machineOrders.section2 !== "") {
        wsSend("error_logs", { message: "Machine is Busy." });
        console.log(`"error_logs", { message: "Machine is Busy." }`);
        res.status(200).send('OK');
    } else {
        machineStatus.section1 = false;
        machineOrders.section1 = "";
        section1.flag = false;
        machineStatus.section2 = false;
        machineOrders.section2 = "";
        section2.flag = false;
        liquidPlatform.flag = false;
        console.log(machineStatus, machineOrders, section1, section2, liquidPlatform);
        const r1 = async () => {
            refx1.section = "Platform Cleaning1";
            let res = await refx1.services({ command: "left_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }
        const r2 = async () => {
            await refx1.sleep(1000);
            refx2.section = "Platform Cleaning2";
            let res = await refx2.services({ command: "right_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }
        await Promise.all([r1(), r2()]);
        res.status(200).send('OK');
    }
});

app.get('/simulateScanner', async (req, res) => {
    console.log('Simulate Scanner');
    console.log(req.query);
    wsSend("scanned-sachet", {
        drinkName: req.query.recipe, id: req.query.recipe,
        "Milk": req.query.Milk,
        "Water": req.query.Water,
        "Curd": req.query.Curd,
        "Cool-M": req.query.CoolM,
        "Blending": req.query.Blending
    });
    console.log(`"scanned-sachet", {
        drinkName: req.query.recipe, id: req.query.recipe,
        "Milk": req.query.Milk,
        "Water": req.query.Water,
        "Curd": req.query.Curd,
        "Cool-M": req.query.CoolM,
        "Blending": req.query.Blending
    }`);
    res.status(200).send('OK');
});

app.get('/recipe_to_local_s1', async (req, res) => {
    if (machineTask.flag === false && machineStatus.default === true) {
        console.log(`Section1: Recipe: ${JSON.stringify(req.query)}`);
        if (req.query.recipe === 'Glass Clean') {
            req.query.Water = '350';
        }
        machineTask.task = req.query;
        machineTask.flag = true;
        choose.section1 = true;
        choose.section2 = false;
        res.status(200).send("OK");
    } else if (machineStatus.default === false) {
        wsSend("error_logs", { message: "Machine not Active" });
        console.log(`"error_logs", { message: "Machine not Active" }`);
        res.status(200).send("OK");
    } else if (machineTask.flag === true) {
        wsSend("error_logs", { message: "Machine Busy" });
        console.log(`"error_logs", { message: "Machine Busy" }`);
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Unknown Error" });
        console.log(`"error_logs", { message: "Unknown Error" }`);
        res.status(200).send("OK");
    }
});

app.get('/recipe_to_local_s2', async (req, res) => {
    if (machineTask.flag === false && machineStatus.default === true) {
        console.log(`Section2: Recipe: ${JSON.stringify(req.query)}`);
        if (req.query.recipe === 'Glass Clean') {
            req.query.Water = '350';
        }
        machineTask.task = req.query;
        machineTask.flag = true;
        choose.section2 = true;
        choose.section1 = false;
        res.status(200).send("OK");
    } else if (machineStatus.default === false) {
        wsSend("error_logs", { message: "Machine not Active" });
        console.log(`"error_logs", { message: "Machine not Active" }`);
        res.status(200).send("OK");;
    } else if (machineTask.flag === true) {
        wsSend("error_logs", { message: "Machine Busy" });
        console.log(`"error_logs", { message: "Machine Busy" }`);
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Unknown Error" });
        console.log(`"error_logs", { message: "Unknown Error" }`);
        res.status(200).send("OK");
    }
});

app.get("/blender_clean", async (req, res) => {
    if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
        machineTask.task = "Blender Clean";
        machineTask.flag = true;
        res.status(200).send("OK");
    } else if (machineTask.flag === true) {
        wsSend("error_logs", { message: "Machine Busy" });
        console.log(`"error_logs", { message: "Machine Busy" }`);
        res.status(200).send("OK");
    } else if (machineStatus.section1 === false && machineStatus.section2 === false) {
        wsSend("error_logs", { message: "Machine is Inactive" });
        console.log(`"error_logs", { message: "Machine is Inactive" }`);
        res.status(200).send("OK");
    } else if (machineOrders.section1 !== "" || machineOrders.section2 !== "") {
        wsSend("error_logs", { message: "Machine is Busy" });
        console.log(`"error_logs", { message: "Machine is Busy" }`);
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Unknown Error" });
        console.log(`"error_logs", { message: "Unknown Error" }`);
        res.status(200).send("OK");
    }
});

app.get("/homing", async (req, res) => {
    if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
        machineTask.task = "Homing";
        machineTask.flag = true;
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Machine Busy" });
        console.log(`"error_logs", { message: "Machine Busy" }`);
        res.status(200).send("OK");
    }
});

app.get("/liquids", async (req, res) => {
    if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "") {
        console.log(`Liq Name: ${req.query.liqNum}, Liq Action: ${req.query.liqAction}`);
        // wsSend("error_logs", { message: `Liq Name: ${req.query.liqNum}, Liq Action: ${req.query.liqAction}` });
        if (req.query.liqNum === "1") {
            if (req.query.liqAction === "start") {
                console.log("Priming", ' -> Doing Liquid 1 Start');
                let res = await l1.writeData(JSON.stringify({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "20000" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 1 Start Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 1 Start Error` });
                }
                console.log("Priming", ' -> Doing Liquid 1 Start Done');
                console.log();
            } else if (req.query.liqAction === "stop") {
                console.log("Priming", ' -> Doing Liquid 1 Stop');
                let res = await l1.writeData(JSON.stringify({ command: "stepper_motor_stop" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 1 Stop Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 1 Stop Error` });
                }
                console.log("Priming", ' -> Doing Liquid 1 Stop Done');
                console.log();
            }
        } else if (req.query.liqNum === "2") {
            if (req.query.liqAction === "start") {
                console.log("Priming", ' -> Doing Liquid 2 Start');
                let res = await l2.writeData(JSON.stringify({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "20000" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 2 Start Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 2 Start Error` });
                }
                console.log("Priming", ' -> Doing Liquid 2 Start Done');
                console.log();
            } else if (req.query.liqAction === "stop") {
                console.log("Priming", ' -> Doing Liquid 2 Stop');
                let res = await l2.writeData(JSON.stringify({ command: "stepper_motor_stop" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 2 Stop Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 2 Stop Error` });
                }
                console.log("Priming", ' -> Doing Liquid 2 Stop Done');
                console.log();
            }
        } else if (req.query.liqNum === "4") {
            if (req.query.liqAction === "start") {
                console.log("Priming", ' -> Doing Liquid 4 Start');
                let res = await l4.writeData(JSON.stringify({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "20000" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 4 Start Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 4 Start Error` });
                }
                console.log("Priming", ' -> Doing Liquid 4 Start Done');
                console.log();
            } else if (req.query.liqAction === "stop") {
                console.log("Priming", ' -> Doing Liquid 4 Stop');
                let res = await l4.writeData(JSON.stringify({ command: "stepper_motor_stop" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 4 Stop Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 4 Stop Error` });
                }
                console.log("Priming", ' -> Doing Liquid 4 Stop Done');
                console.log();
            }
        } else if (req.query.liqNum === "6") {
            if (req.query.liqAction === "start") {
                console.log("Priming", ' -> Doing Liquid 6 Start');
                let res = await l6.writeData(JSON.stringify({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "20000" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 6 Start Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 6 Start Error` });
                }
                console.log("Priming", ' -> Doing Liquid 6 Start Done');
                console.log();
            } else if (req.query.liqAction === "stop") {
                console.log("Priming", ' -> Doing Liquid 6 Stop');
                let res = await l6.writeData(JSON.stringify({ command: "stepper_motor_stop" }));
                if (res !== 1) {
                    console.log("Priming", ' -> Doing Liquid 6 Stop Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 6 Stop Error` });
                }
                console.log("Priming", ' -> Doing Liquid 6 Stop Done');
                console.log();
            }
        }
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Machine Not Active" });
        console.log(`"error_logs", { message: "Machine Not Active" }`);
        res.status(200).send('Machine Not Active');
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

async function reset() {
    await led.combine_commands({ command: "set_color", station: "1", color: "2" });
    await sleep(2000);
    await led.combine_commands({ command: "set_color", station: "2", color: "2" });
    await sleep(2000);
    wsSend("station1", { stage: "Clear", drinkName: "" });
    wsSend("station2", { stage: "Clear", drinkName: "" });
    console.log(`"station1", { stage: "Clear", drinkName: "" }`);
    console.log(`"station2", { stage: "Clear", drinkName: "" }`);
    const reset_section1 = async () => {
        bg1.section = "Homing1";
        refx1.section = "Homing1";
        bc1.section = "Homing1";

        const run1 = async () => {
            let res = await bg1.combine_commands({ command: "blender_stop" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await bg1.combine_commands({ command: "bgantry_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx1.combine_commands({ command: "left_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx1.combine_commands({ command: "go_to_homefl" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        const run2 = async () => {
            await bc1.sleep(5000);
            let res = await bc1.combine_commands({ command: "drain_open" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        await Promise.all([run1(), run2()]);

        machineStatus.section1 = true;
    }

    const reset_section2 = async () => {
        bg2.section = "Homing2";
        refx2.section = "Homing2";
        bc2.section = "Homing2";

        const run1 = async () => {
            let res = await bg2.combine_commands({ command: "blender_stop" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await bg2.combine_commands({ command: "bgantry_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx2.combine_commands({ command: "right_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx2.combine_commands({ command: "go_to_homefr" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        const run2 = async () => {
            await bc2.sleep(5000);
            let res = await bc2.combine_commands({ command: "drain_open" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        await Promise.all([run1(), run2()]);
        machineStatus.section2 = true;
    }

    let is_liquid = false;

    const liq_sec = async (liq, section) => {
        await liq.sleep(3000);
        try {
            liq.section = section;
            let res = await liq.combine_commands({ command: "get_Liq_lms" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") {
                is_liquid = true;
            }
            check_res(res);
        } catch (e) {
            console.log("HomingL ->", e.message);
            is_liquid = true;
        }
    }

    const run_reset_section1 = async () => {
        try {
            await reset_section1();
        } catch (e) {
            console.log("Homing1 ->", e.message);
            machineStatus.section1 = false;
            console.log(machineStatus);
        }
    }

    const run_reset_section2 = async () => {
        try {
            await reset_section2();
        } catch (e) {
            console.log("Homing2 ->", e.message);
            machineStatus.section2 = false;
            console.log(machineStatus);
        }
    }

    await Promise.all([run_reset_section1(), run_reset_section2(), liq_sec(l1, "HomingL"), /*liq_sec(l2, "HomingL"), liq_sec(l3, "HomingL"),*/ liq_sec(l4, "HomingL")/*, liq_sec(l5, "HomingL")*/, liq_sec(l6, "HomingL")]);

    if (is_liquid) {
        machineStatus.section1 = false;
        machineStatus.section2 = false;
    }

    machineOrders.section1 = "";
    machineOrders.section2 = "";
    section1.flag = false;
    section2.flag = false;
    liquidPlatform.flag = false;
    if (machineStatus.section1 === false && machineStatus.section2 === false) {
        wsSend("error_logs", { message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` });
        console.log("error_logs", JSON.stringify({ message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` }));
        await led.combine_commands({ command: "set_color", station: "1", color: "2" });
        await sleep(2000);
        await led.combine_commands({ command: "set_color", station: "2", color: "2" });
        await sleep(2000);
    } else if ((machineStatus.section1 === false && machineStatus.section2 === true) || (machineStatus.section1 === true && machineStatus.section2 === false)) {
        wsSend("error_logs", { message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` });
        console.log("error_logs", JSON.stringify({ message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` }));
        if (machineStatus.section2 === true) {
            await led.combine_commands({ command: "set_color", station: "1", color: "2" });
            await sleep(2000);
            await led.combine_commands({ command: "set_color", station: "2", color: "1" });
            await sleep(2000);
        } else if (machineStatus.section1 === true) {
            await led.combine_commands({ command: "set_color", station: "1", color: "1" });
            await sleep(2000);
            await led.combine_commands({ command: "set_color", station: "2", color: "2" });
            await sleep(2000);
        }
    } else {
        wsSend("error_logs", { message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}\n You Can Use the Machine to it's Full Potential` });
        console.log("error_logs", JSON.stringify({ message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}\n You Can Use the Machine to it's Full Potential` }));
        await led.combine_commands({ command: "set_color", station: "1", color: "1" });
        await sleep(2000);
        await led.combine_commands({ command: "set_color", station: "2", color: "1" });
        await sleep(2000);
    }
}

async function liquids(task, section) {

    async function liquid1() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL1) * Number(recipe_l.L1)) + Number(process.env.cL1));
        if (Number(recipe_l.L1) > 0) {
            console.log(section, ' -> Liquid 1 M: ', process.env.mL1);
            console.log(section, ' -> Liquid 1 C: ', process.env.cL1);
            console.log(section, ' -> Liquid 1 Weight: ', recipe_l.L1);
            console.log(section, ' -> Doing Liquid 1 Run Pulse', steps);
            l1.section = section;
            let res = await l1.combine_commands({ command: "stepper_motor_run_volume", speed: "8500", steps: `${steps}`, direction: "0", duration: "45000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "Liquid 1 Dispensing Error"});
            check_res(res);
        }
    }

    async function liquid2() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL2) * Number(recipe_l.L2)) + Number(process.env.cL2));
        if (Number(recipe_l.L2) > 0) {
            console.log(section, ' -> Liquid 2 M: ', process.env.mL2);
            console.log(section, ' -> Liquid 2 C: ', process.env.cL2);
            console.log(section, ' -> Liquid 2 Weight: ', recipe_l.L2);
            console.log(section, ' -> Doing Liquid 2 Run Pulse', steps);
            l2.section = section;
            let res = await l2.combine_commands({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: `${steps}` });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "Liquid 2 Dispensing Error"});
            check_res(res);
        }
    }

    async function liquid3() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL3) * Number(recipe_l.L3)) + Number(process.env.cL3));
        if (Number(recipe_l.L3) > 0) {
            console.log(section, ' -> Liquid 3 M: ', process.env.mL3);
            console.log(section, ' -> Liquid 3 C: ', process.env.cL3);
            console.log(section, ' -> Liquid 3 Weight: ', recipe_l.L3);
            console.log(section, ' -> Doing Liquid 3 Run Pulse', steps);
            l4.section = section;
            let res = await l3.combine_commands({ command: "stepper_motor_run_timed", speed: "8500", duration: `${steps}`, direction: "0" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "Liquid 3 Dispensing Error"});
            check_res(res);
        }
    }

    async function liquid4() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL4) * Number(recipe_l.L4)) + Number(process.env.cL4));
        if (Number(recipe_l.L4) > 0) {
            console.log(section, ' -> Liquid 4 M: ', process.env.mL4);
            console.log(section, ' -> Liquid 4 C: ', process.env.cL4);
            console.log(section, ' -> Liquid 4 Weight: ', recipe_l.L4);
            console.log(section, ' -> Doing Liquid 4 Run Pulse', steps);
            l4.section = section;
            let res = await l4.combine_commands({ command: "stepper_motor_run_volume", speed: "8500", direction: "0", duration: `45000`, steps: `${steps}` });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "Liquid 4 Dispensing Error"});
            check_res(res);
        }
    }

    async function liquid5() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL5) * Number(recipe_l.L5)) + Number(process.env.cL5));
        if (Number(recipe_l.L5) > 0) {
            console.log(section, ' -> Liquid 5 M: ', process.env.mL5);
            console.log(section, ' -> Liquid 5 C: ', process.env.cL5);
            console.log(section, ' -> Liquid 5 Weight: ', recipe_l.L5);
            console.log(section, ' -> Doing Liquid 5 Run Pulse', steps);
            l6.section = section;
            let res = await l5.combine_commands({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: `${steps}` });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "Liquid 5 Dispensing Error"});
            check_res(res);
        }
    }

    async function liquid6() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL6) * Number(recipe_l.L6)) + Number(process.env.cL6));
        if (Number(recipe_l.L6) > 0) {
            console.log(section, ' -> Liquid 6 M: ', process.env.mL6);
            console.log(section, ' -> Liquid 6 C: ', process.env.cL6);
            console.log(section, ' -> Liquid 6 Weight: ', recipe_l.L6);
            console.log(section, ' -> Doing Liquid 6 Run Pulse', steps);
            l6.section = section;
            let res = await l6.combine_commands({ command: "stepper_motor_run_volume", speed: "8500", steps: `${steps}`, direction: "0", duration: "45000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "Liquid 6 Dispensing Error"});
            check_res(res);
        }
    }

    await Promise.all([liquid1(), liquid2(), /*liquid3(),*/ liquid4(), /*liquid5(),*/ liquid6()]);
}

async function blending(task, section, blender) {
    const blending_pattern = task.BlendingPattern.toLowerCase();
    console.log(`Blending Patter: ${blending_pattern}`);
    blender.section = section;
    let start = Date.now();
    if (blending_pattern === "medium") {
        let res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ command: "bgantry_goto_with_steps", speed: "150", given_position: "137", delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(5000);

        res = await blender.combine_commands({ command: "bgantry_goto_with_steps", speed: "150", given_position: "80", delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(2000);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "137" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(2000);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "137" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "80" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(1000);

        res = await blender.combine_commands({ command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        let end = Date.now();
        console.log(`High Blending Pattern Time taken: ${end - start} ms`);
    } else if (blending_pattern === "high") {
        let res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ command: "bgantry_goto_with_steps", speed: "150", given_position: "137", delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(5000);

        res = await blender.combine_commands({ command: "bgantry_goto_with_steps", speed: "150", given_position: "80", delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(2000);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "137" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(2000);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        for (let i = 0; i < 3; i++) {
            res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "137" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await blender.combine_commands({ command: "get_enc_val" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);

            res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "80" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await blender.combine_commands({ command: "get_enc_val" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
        }

        res = await blender.combine_commands({ command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(1000);

        res = await blender.combine_commands({ command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        let end = Date.now();
        console.log(`Medium Blending Pattern Time taken: ${end - start} ms`);
    } else if (blending_pattern === "low") {
        let res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "137" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "blender_run_timed", time_ms: "1000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(500);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "80" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        // await blender.sleep(1000);

        // res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "137" });
        // console.log(`Outer: ${JSON.stringify(res)}\n`);
        // check_res(res);

        // res = await blender.combine_commands({ command: "get_enc_val" });
        // console.log(`Outer: ${JSON.stringify(res)}\n`);

        // res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "80" });
        // console.log(`Outer: ${JSON.stringify(res)}\n`);
        // check_res(res);

        // res = await blender.combine_commands({ command: "get_enc_val" });
        // console.log(`Outer: ${JSON.stringify(res)}\n`);

        // res = await blender.combine_commands({ command: "blender_stop" });
        // console.log(`Outer: ${JSON.stringify(res)}\n`);
        // check_res(res);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(1000);

        res = await blender.combine_commands({ command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        let end = Date.now();
        console.log(`Low Blending Pattern Time taken: ${end - start} ms`);
    } else {
        let res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "85" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "137" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(3000);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "80" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(1000);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "137" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "80" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        res = await blender.combine_commands({ command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ command: "bgantry_goto", speed: "150", given_position: "60" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        await blender.sleep(1000);

        res = await blender.combine_commands({ command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);


        let end = Date.now();
        console.log(`Low Blending Pattern Time taken: ${end - start} ms`);
    }
}

async function old_blender_clean(section, cleaning, blender) {
    cleaning.section = section;
    blender.section = section;

    let res = await cleaning.combine_commands({ command: "drain_close" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ command: "bgantry_clean" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await cleaning.combine_commands({ command: "pump_run_timed", "time_ms": "5000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ command: "blender_run_timed", "time_ms": "6000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(2000);

    const bg_do = async () => {
        let res = await blender.combine_commands({ command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const cm_do = async () => {
        let res = await cleaning.combine_commands({ command: "drain_open" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    await Promise.all([bg_do(), cm_do()]);
}

async function new_blender_clean(section, cleaning, blender) {
    blender.section = section;
    cleaning.section = section;

    let res = await blender.combine_commands({ command: "bgantry_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ command: "set_mode", mode: "1" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ command: "bgantry_clean" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    const r1 = async () => {
        await cleaning.sleep(2000);
        let res = await cleaning.combine_commands({ command: "drain_close" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await cleaning.sleep(6000);

        res = await cleaning.combine_commands({ command: "drain_open" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const r2 = async () => {
        await blender.sleep(5000);
        let res = await blender.combine_commands({ command: "blender_run_timed", "time_ms": "10000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const r3 = async () => {
        let res = await cleaning.combine_commands({ command: "pump_run_timed", "time_ms": "12000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    await Promise.all([r1(), r2(), r3()]);

    res = await blender.combine_commands({ command: "bgantry_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);
}

async function all_tube_priming() {
    refx1.section = "All Tube Priming";
    refx2.section = "All Tube Priming";
    l2.section = "All Tube Priming";
    l4.section = "All Tube Priming";
    l6.section = "All Tube Priming";
    l1.section = "All Tube Priming";
    try {
        let res = await refx1.combine_commands({ command: "right_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await l1.combine_commands({ command: "stepper_motor_run_timed", duration: "8000", direction: "0", speed: "8500" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await l2.combine_commands({ command: "stepper_motor_run_timed", duration: "8000", direction: "0", speed: "8500" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await l3.combine_commands({ command: "stepper_motor_run_timed", duration: "8000", direction: "0", speed: "8500" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await refx1.combine_commands({ command: "go_to_homefr" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

    } catch (e) {
        console.log(e.message);
        machineStatus.section1 = false;
    }

    try {
        let res = await refx2.combine_commands({ command: "left_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await l4.combine_commands({ command: "stepper_motor_run_timed", duration: "8000", direction: "0", speed: "8500" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await l5.combine_commands({ command: "stepper_motor_run_timed", duration: "8000", direction: "0", speed: "8500" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await l6.combine_commands({ command: "stepper_motor_run_timed", duration: "12000", direction: "0", speed: "8500" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await refx2.combine_commands({ command: "go_to_homefl" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    } catch (e) {
        console.log(e.message);
        machineStatus.section2 = false;
    }

    if (machineStatus.section1 === false && machineStatus.section2 === false) {
        console.log("Both sections failed");
        throw new Error("Both sections failed");
    }
}

async function all_tube_cleaning() {
    const liquid_process = async (liquid) => {
        await sleep((Math.floor(Math.random() * 5) + 1) * 1000);
        liquid.section = "All Tube Cleaning";
        let res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "25000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        for (let i = 1; i <= 30; i++) {
            res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "2000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "1", duration: "1000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        res = await liquid.services({ command: "stepper_motor_run_timed", speed: "8500", direction: "0", duration: "15000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    await Promise.all([liquid_process(l1), liquid_process(l2), liquid_process(l3), liquid_process(l4), liquid_process(l5), liquid_process(l6)]);
}

async function recipe_section1() {
    await waitForValueChange(section1, true, 9000000000000);
    await waitForValueChange(liquidPlatform, false, 9000000000000);
    refx1.section = "Section1";
    liquidPlatform.flag = true;

    let res = await refx1.combine_commands({ command: "right_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    machineOrders.stage1 = "Liquid Dispensing";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe }));
    try {
        await liquids(machineOrders.section1, 'Section1');
    } catch (e) {
        console.log(e.message);
        throw new Error("Section1 -> Liquids Dispensing Error");
    }

    res = await refx1.combine_commands({ command: "jog_left", speed: "6000", acceleration: "6000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    liquidPlatform.flag = false;
    wsSend("station1", {
        stage: "Blending", drinkName: machineOrders.section1.recipe
    });
    console.log(`"station1", {
        stage: "Blending", drinkName: machineOrders.section1.recipe
    }`);
    try {
        if (machineOrders.section1 !== "Priming") {
            await Promise.all([blending(machineOrders.section1, 'Section1', bg1)/*, blender_clean1("Section1", bc1)*/]);
        }
    } catch (e) {
        console.log(e.message);
        throw new Error("Section1 -> Blending1 Pattern Error");
    }

    await led.combine_commands({ command: "set_color", station: "1", color: "3" });

    res = await refx1.combine_commands({ command: "go_to_homefl" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await refx1.combine_commands({ command: "emergency_stop" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    machineOrders.stage1 = "Order Completed";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe }));

    const wait_for_glass_pick = async () => {
        while (true) {
            let res = await refx1.combine_commands({ command: "get_glass_ir_state" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
            if (res.response_reason === "{REF1,RGIR,0}") {
                break;
            } else if (res.response_reason === "{REF1,RGIR,1}") {
                await sleep(2000);
            }
        }
    }

    if (machineOrders.section1 !== "Priming") {
        await Promise.all([new_blender_clean("Section1", bc1, bg1)/*, wait_for_glass_pick()*/]);
    } else {
        await Promise.all([wait_for_glass_pick()]);
    }

    res = await refx1.combine_commands({ command: "disable_driver" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    section1.flag = false;
    machineOrders.stage1 = "Clear";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe }));
    machineOrders.section1 = "";

    await led.combine_commands({ command: "set_color", station: "1", color: "1" });
}

async function recipe_section2() {
    await waitForValueChange(section2, true, 9000000000000);
    await waitForValueChange(liquidPlatform, false, 9000000000000);
    refx2.section = "Section2";
    liquidPlatform.flag = true;

    let res = await refx2.combine_commands({ command: "left_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    machineOrders.stage2 = "Liquid Dispensing";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe });
    console.log("station2", JSON.stringify({ stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe }));
    try {
        await liquids(machineOrders.section2, 'Section2');
    } catch (e) {
        console.log(e.message);
        throw new Error("Liquids Dispensing Error");
    }

    res = await refx2.combine_commands({ command: "jog_right", speed: "6000", acceleration: "6000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    liquidPlatform.flag = false;
    wsSend("station2", {
        stage: "Blending", drinkName: machineOrders.section2.recipe
    });
    console.log(`"station2", {
        stage: "Blending", drinkName: machineOrders.section2.recipe
    }`);
    try {
        if (machineOrders.section2 !== "Priming") {
            await Promise.all([blending(machineOrders.section2, 'Section2', bg2)/*, blender_clean1("Section2", bc2)*/]);
        }
    } catch (e) {
        console.log(e.message);
        throw new Error("Section2 -> Blending2 Pattern Error");
    }

    await led.combine_commands({ command: "set_color", station: "2", color: "3" });

    res = await refx2.combine_commands({ command: "go_to_homefr" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await refx2.combine_commands({ command: "emergency_stop" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    machineOrders.stage2 = "Order Completed";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe });
    console.log("station2", JSON.stringify({ stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe }));

    const wait_for_glass_pick = async () => {
        while (true) {
            let res = await refx2.combine_commands({ command: "get_glass_ir_state" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
            if (res.response_reason === "{REF2,RGIR,0}") {
                break;
            } else if (res.response_reason === "{REF2,RGIR,1}") {
                await sleep(2000);
            }
        }
    }

    if (machineOrders.section2 !== "Priming") {
        await Promise.all([new_blender_clean("Section2", bc2, bg2)/*, wait_for_glass_pick()*/]);
    } else {
        await Promise.all([wait_for_glass_pick()]);
    }

    res = await refx2.combine_commands({ command: "disable_driver" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    section2.flag = false;
    machineOrders.stage2 = "Clear";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe });
    console.log(`"station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe }`);
    machineOrders.section2 = "";
    await led.combine_commands({ command: "set_color", station: "2", color: "1" });
}

async function machine_process() {
    while (true) {
        try {
            await waitForValueChange(machineTask, true, 9000000000000);
            if (machineTask.task === "Blender Clean" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "Blender Cleaning Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "Blender Cleaning Process is Active.\nPlease Wait for the process to complete." }`);
                await reset();
                const clean_blender1 = async () => {
                    if (machineStatus.section1 === true) {
                        try {
                            await old_blender_clean("Blender Cleaning1", bc1, bg1);
                            await new_blender_clean("Blender Cleaning1", bc1, bg1);
                        } catch (e) {
                            console.log(e.message);
                            machineStatus.section1 = false;
                        }
                    }
                }

                const clean_blender2 = async () => {
                    if (machineStatus.section2 === true) {
                        try {
                            await old_blender_clean("Blender Cleaning2", bc2, bg2);
                            await new_blender_clean("Blender Cleaning2", bc2, bg2);
                        } catch (e) {
                            console.log(e.message);
                            machineStatus.section2 = false;
                        }
                    }
                }

                await Promise.all([clean_blender1(), clean_blender2()]);
            } else if (machineTask.task === "Homing" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "Homing Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "Homing Process is Active.\nPlease Wait for the process to complete." }`);
                try {
                    await reset();
                } catch (e) {
                    console.log(e.message);
                }
            } else if (machineTask.task === "All Tube Priming" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "All Tube Priming Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "All Tube Priming Process is Active.\nPlease Wait for the process to complete." }`);
                try {
                    await all_tube_priming();
                } catch (e) {
                    console.log(e.message);
                    machineStatus.section1 = false;
                    machineStatus.section2 = false;
                }
            } else if (machineTask.task === "All Tube Cleaning" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "All Tube Cleaning Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "All Tube Cleaning Process is Active.\nPlease Wait for the process to complete." }`);
                try {
                    await all_tube_cleaning();
                } catch (e) {
                    console.log(e.message);
                    machineStatus.section1 = false;
                    machineStatus.section2 = false;
                }
            } else if (machineStatus.default === true) {
                if (choose.section1 === true && machineStatus.section1 === false) {
                    wsSend("error_logs", { message: "Only Section2 is Active" });
                    console.log(`"error_logs", { message: "Only Section2 is Active" }`);
                    await sleep(3000);
                    machineTask.task = "";
                    machineTask.flag = false;
                    choose.section1 === false;
                    continue;
                } else if (choose.section1 === true && machineOrders.section1 !== "") {
                    wsSend("error_logs", { message: "Section1 is Busy" });
                    console.log(`"error_logs", { message: "Section1 is Busy" }`);
                    await sleep(3000);
                    machineTask.task = "";
                    machineTask.flag = false;
                    choose.section1 === false;
                    continue;
                } else if (choose.section2 === true && machineStatus.section2 === false) {
                    wsSend("error_logs", { message: "Only Section1 is Active" });
                    console.log(`"error_logs", { message: "Only Section1 is Active" }`);
                    await sleep(3000);
                    machineTask.task = "";
                    machineTask.flag = false;
                    choose.section2 === false;
                    continue;
                } else if (choose.section2 === true && machineOrders.section2 !== "") {
                    wsSend("error_logs", { message: "Section2 is Busy" });
                    console.log(`"error_logs", { message: "Section2 is Busy" }`);
                    await sleep(3000);
                    machineTask.task = "";
                    machineTask.flag = false;
                    choose.section2 === false;
                    continue;
                }

                if (machineStatus.section1 === true && machineOrders.section1 === "" && choose.section1 === true) {
                    refx1.section = "Section1";
                    choose.section1 = false;
                    let res = await refx1.combine_commands({ command: "get_platform_ir_state" });
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                    check_res(res);

                    if (res.response_reason === "{REF1,RPIR,0}") {
                        let res = await refx1.combine_commands({ command: "left_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx1.combine_commands({ command: "go_to_homefl" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    machineOrders.section1 = machineTask.task;
                    section1.flag = true;
                    machineOrders.stage1 = "Order Accepted";
                    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.recipe });
                    console.log(`"station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1 }`);
                    await led.combine_commands({ command: "set_color", station: "1", color: "2" });
                    spawn(`echo "Incoming Order S1:- ${machineOrders.section1}" | ts '%d-%m-%Y %H:%M:%S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                    if (machineOrders.section1 !== "Priming" && machineOrders.section1 !== "Glass Clean") {
                        sendToSheet.data.push(machineOrders.section1);
                        sendToSheet.flag = true;
                    }

                } else if (machineStatus.section2 === true && machineOrders.section2 === "" && choose.section2 === true) {
                    choose.section2 = false;
                    refx2.section = "Section2";
                    let res = await refx2.combine_commands({ command: "get_platform_ir_state" });
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                    check_res(res);

                    if (res.response_reason === "{REF2,RPIR,0}") {
                        let res = await refx2.combine_commands({ command: "right_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx2.combine_commands({ command: "go_to_homefr" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    machineOrders.section2 = machineTask.task;
                    section2.flag = true;
                    machineOrders.stage2 = "Order Accepted";
                    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.recipe });
                    console.log(`"station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 }`);
                    await led.combine_commands({ command: "set_color", station: "2", color: "2" });
                    spawn(`echo "Incoming Order S2:- ${machineOrders.section2}" | ts '%d-%m-%Y %H:%M:%S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                    if (machineOrders.section1 !== "Priming" && machineOrders.section1 !== "Glass Clean") {
                        sendToSheet.data.push(machineOrders.section2);
                        sendToSheet.flag = true;
                    }
                }

            }
        }
        catch (e) {
            console.log(e.message);
        }
        machineTask.task = "";
        machineTask.flag = false;
    }
}

async function send_to_googlesheet() {
    try {
        console.log("Address: ", process.env.BALENA_SUPERVISOR_ADDRESS);
        console.log("Api Key: ", process.env.BALENA_SUPERVISOR_API_KEY);
        const response = await axios.get(`${process.env.BALENA_SUPERVISOR_ADDRESS}/v2/device/name?apikey=${process.env.BALENA_SUPERVISOR_API_KEY}`);
        sendToSheet.deviceName = response.data.deviceName;
        console.log("Device Name: ", sendToSheet.deviceName);
    } catch (e) {
        console.log("Error: ", e.message);
        process.exit(0);
    }
    try {
        while (true) {
            console.log(`Waiting`);
            await waitForValueChange(sendToSheet, true, 9000000000000);
            while (sendToSheet.data.length > 0) {
                console.log(`Sending`);
                console.log(`Length: ${sendToSheet.data.length}`);
                try {
                    await axios.get(`https://script.google.com/macros/s/AKfycbxNBmVQh-yTCDlNnT3U8D-upsEAqHUDJzloRTUa0uU6v8ZAWh3b4iGDDV_8cYgW7RmR/exec?sheetName=${sendToSheet.deviceName}&drinkName=${sendToSheet.data[0]}`);
                    sendToSheet.data.shift();
                } catch (e) {
                    console.log("Error");
                    await sleep(10000);
                }
                await sleep(1000);
            }
            sendToSheet.flag = false;
        }
    } catch (e) {
        console.log(e.message);
    }
}

(async () => {

    while (true) {
        if (refx1.isConnected === true &&
            refx2.isConnected === true &&
            bg1.isConnected === true &&
            bg2.isConnected === true &&
            bc1.isConnected === true &&
            bc2.isConnected === true &&
            l1.isConnected === true &&
            l2.isConnected === true &&
            l4.isConnected === true &&
            l6.isConnected === true &&
            led.isConnected === true) {
            console.log('****************************All Modules Connected****************************');
            await refx1.sleep(5000);
            refx1.port.flush();
            refx1.port.drain();
            refx2.port.flush();
            refx2.port.drain();
            bg1.port.flush();
            bg1.port.drain();
            bg2.port.flush();
            bg2.port.drain();
            bc1.port.flush();
            bc1.port.drain();
            bc2.port.flush();
            bc2.port.drain();
            l1.port.flush();
            l1.port.drain();
            l2.port.flush();
            l2.port.drain();
            // l3.port.flush();
            // l3.port.drain();
            l4.port.flush();
            l4.port.drain();
            // l5.port.flush();
            // l5.port.drain();
            l6.port.flush();
            l6.port.drain();
            led.port.flush();
            led.port.drain();
            break;
        }
        await refx1.sleep(1000);
    }

    try {
        await reset();
    } catch (e) {
        console.log(e.message);
    }


    const run_recipe_section1 = async () => {
        while (true) {
            try {
                await recipe_section1();
            } catch (e) {
                const reset1_small = async () => {
                    bg1.section = "Section1 Homing";
                    refx1.section = "Section1 Homing";
                    bc1.section = "Section1 Homing";

                    const run1 = async () => {
                        let res = await bg1.combine_commands({ command: "blender_stop" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await bg1.combine_commands({ command: "bgantry_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx1.combine_commands({ command: "left_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx1.combine_commands({ command: "go_to_homefl" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    const run2 = async () => {
                        let res = await bc1.combine_commands({ command: "drain_open" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    await Promise.all([run1(), run2()]);
                }

                try {
                    // await reset1_small();
                    liquidPlatform.flag = false;
                } catch (e) {
                    console.log(e.message);
                    let res = await refx1.combine_commands({ command: "disable_driver" });
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                }
                console.log(e.message);
                machineStatus.section1 = false;
                machineOrders.section1 = "";
                section1.flag = false;
            }
        }
    }

    const run_recipe_section2 = async () => {
        while (true) {
            try {
                await recipe_section2();
            } catch (e) {
                const reset2_small = async () => {
                    bg2.section = "Section2 Homing";
                    refx2.section = "Section2 Homing";
                    bc2.section = "Section2 Homing";

                    const run1 = async () => {
                        let res = await bg2.combine_commands({ command: "blender_stop" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await bg2.combine_commands({ command: "bgantry_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx2.combine_commands({ command: "right_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx2.combine_commands({ command: "go_to_homefr" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    const run2 = async () => {
                        let res = await bc2.combine_commands({ command: "drain_open" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    await Promise.all([run1(), run2()]);
                }

                try {
                    // await reset2_small();
                    liquidPlatform.flag = false;
                } catch (e) {
                    console.log(e.message);
                    let res = await refx2.combine_commands({ command: "disable_driver" });
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                }
                console.log(e.message);
                machineStatus.section2 = false;
                machineOrders.section2 = "";
                section2.flag = false;
            }
        }
    }

    await Promise.all([run_recipe_section1(), run_recipe_section2(), machine_process()/*, send_to_googlesheet()*/]);
})();
