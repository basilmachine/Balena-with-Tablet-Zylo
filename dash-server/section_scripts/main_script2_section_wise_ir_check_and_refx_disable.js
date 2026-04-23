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
const x_z_data = require(`../recepies_data/only_recipes_detail_blinkit-machine`);

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function check_res(res, err_msg) {
    if (res.response_name !== "Command Completed") {
        console.log("Exiting");
        console.log(`${JSON.stringify(res)}`);
        throw new Error(`${JSON.stringify(res)}`);
    }
}
const wsSend = (event, data) => {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ event, data }));
        }
    });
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

const refx1 = new SerialPortHandler('REF1', 115200, 'Connecting'); // Replace with your port
const refx2 = new SerialPortHandler('REF2', 115200, 'Connecting'); // Replace with your port
const l1 = new SerialPortHandler('L1', 115200, "Connecting"); // Replace with your port
const l2 = new SerialPortHandler('L2', 115200, "Connecting"); // Replace with your port
const l4 = new SerialPortHandler('L4', 115200, "Connecting"); // Replace with your port
const l6 = new SerialPortHandler('L6', 115200, "Connecting"); // Replace with your port
const bg1 = new SerialPortHandler('B1', 115200, "Connecting"); // Replace with your port
const bg2 = new SerialPortHandler('B2', 115200, "Connecting"); // Replace with your port
const bc1 = new SerialPortHandler('C1', 115200, "Connecting"); // Replace with your port
const bc2 = new SerialPortHandler('C2', 115200, "Connecting"); // Replace with your port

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

// const port = new SerialPort({
//     path: '/dev/ttyACM0',
//     baudRate: 9600,
//     dataBits: 8,
//     parity: 'none',
//     stopBits: 1,
//     flowControl: false,
//     autoOpen: false,
// });

// port.open(function (err) {
//     if (err) {
//         return console.log('Error opening port: ', err.message);
//     }
//     console.log('Serial Port Opened');
// });

// port.on('data', function (data) {
//     console.log('Data received: ', data.toString());
//     let recipe = data.toString().replace("\r", "").split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
//     if (x_z_data.hasOwnProperty(recipe)) {
//         wsSend("scanned-sachet", { drinkName: recipe, id: recipe, "Milk": x_z_data[recipe]["milk"], "Water": x_z_data[recipe]["water"], "Curd": x_z_data[recipe]["curd"], "Cool-M": x_z_data[recipe]["koolm"] });
//         console.log("scanned-sachet", { drinkName: recipe, id: recipe, "Milk": x_z_data[recipe]["milk"], "Water": x_z_data[recipe]["water"], "Curd": x_z_data[recipe]["curd"], "Cool-M": x_z_data[recipe]["koolm"] });
//     } else {
//         wsSend("error_logs", { message: "Recipe Does Not Exist" });
//     }
// });

// port.on('error', function (err) {
//     console.log('Error: ', err.message);
// });

let busy = false;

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
        // await led(1, 2);
        await sleep(2000);
        // await led(2, 2);
        await sleep(2000);
        console.log(machineStatus, machineOrders, section1, section2, liquidPlatform);
        res.status(200).send('OK');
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
    if (x_z_data.hasOwnProperty(req.query.recipe.replace("\r", ""))) {
        wsSend("scanned-sachet", {
            drinkName: req.query.recipe.replace("\r", ""), id: req.query.recipe.replace("\r", ""),
            "Milk": x_z_data[req.query.recipe.replace("\r", "")]["milk"],
            "Water": x_z_data[req.query.recipe.replace("\r", "")]["water"],
            "Curd": x_z_data[req.query.recipe.replace("\r", "")]["curd"],
            "Cool-M": x_z_data[req.query.recipe.replace("\r", "")]["koolm"]
        });
        console.log(`"scanned-sachet", {
            drinkName: req.query.recipe.replace("\r", ""), id: req.query.recipe.replace("\r", ""),
            "Milk": x_z_data[req.query.recipe.replace("\r", "")]["milk"],
            "Water": x_z_data[req.query.recipe.replace("\r", "")]["water"],
            "Curd": x_z_data[req.query.recipe.replace("\r", "")]["curd"],
            "Cool-M": x_z_data[req.query.recipe.replace("\r", "")]["koolm"]
        }`);
    } else {
        wsSend("error_logs", { message: "Recipe Does Not Exist" });
        console.log(`"error_logs", { message: "Recipe Does Not Exist" }`);
    }
    res.status(200).send('OK');
});

app.get('/recipe_to_local_s1', async (req, res) => {
    console.log(res.query);
    if (machineTask.flag === false && x_z_data.hasOwnProperty(req.query.recipe.replace("\r", "")) && machineStatus.default === true) {
        console.log(`Section1: Recipe: ${req.query.recipe}`);
        machineTask.task = req.query.recipe.replace("\r", "");
        machineTask.flag = true;
        choose.section1 = true;
        choose.section2 = false;
        res.status(200).send("OK");
    } else if (machineStatus.default === false) {
        wsSend("error_logs", { message: "Machine not Active" });
        console.log(`"error_logs", { message: "Machine not Active" }`);
        res.status(200).send("OK");;
    } else if (machineTask.flag === true) {
        wsSend("error_logs", { message: "Machine Busy" });
        console.log(`"error_logs", { message: "Machine Busy" }`);
        res.status(200).send("OK");
    } else if (!x_z_data.hasOwnProperty(req.query.recipe.replace("\r", ""))) {
        wsSend("error_logs", { message: "Recipe Does Not Exist" });
        console.log(`"error_logs", { message: "Recipe Does Not Exist" }`);
        res.status(200).send("OK");
    } else {
        wsSend("error_logs", { message: "Unknown Error" });
        console.log(`"error_logs", { message: "Unknown Error" }`);
        res.status(200).send("OK");
    }
});

app.get('/recipe_to_local_s2', async (req, res) => {
    if (machineTask.flag === false && x_z_data.hasOwnProperty(req.query.recipe.replace("\r", "")) && machineStatus.default === true) {
        console.log(`Section2: Recipe: ${req.query.recipe}`);
        machineTask.task = req.query.recipe.replace("\r", "");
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
    } else if (!x_z_data.hasOwnProperty(req.query.recipe.replace("\r", ""))) {
        wsSend("error_logs", { message: "Recipe Does Not Exist" });
        console.log(`"error_logs", { message: "Recipe Does Not Exist" }`);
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
    if (machineTask.flag === false && machineOrders.section1 === "" && machineOrders.section2 === "" && (machineStatus.section1 === true || machineStatus.section2 === true)) {
        console.log(`Liq Name: ${req.query.liqNum}, Liq Action: ${req.query.liqAction}`);
        // wsSend("error_logs", { message: `Liq Name: ${req.query.liqNum}, Liq Action: ${req.query.liqAction}` });
        if (req.query.liqNum === "1") {
            if (req.query.liqAction === "start") {
                console.log("Priming", ' -> Doing Liquid 1 Start');
                let res = await l1.writeData(JSON.stringify({ command: "stepper_motor_start", speed: "8500", direction: "0" }));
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
                let res = await l2.writeData(JSON.stringify({ command: "stepper_motor_start", speed: "8500", direction: "0" }));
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
                let res = await l4.writeData(JSON.stringify({ command: "stepper_motor_start", speed: "8500", direction: "0" }));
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
                let res = await l6.writeData(JSON.stringify({ command: "stepper_motor_start", speed: "8500", direction: "0" }));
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
    wsSend("station1", { stage: "Clear", drinkName: "" });
    wsSend("station2", { stage: "Clear", drinkName: "" });
    console.log(`"station1", { stage: "Clear", drinkName: "" }`);
    console.log(`"station2", { stage: "Clear", drinkName: "" }`);
    const reset_section1 = async () => {
        bg1.section = "Homing1";
        refx1.section = "Homing1";
        bc1.section = "Homing1";

        const run1 = async () => {
            let res = await bg1.services({ command: "blender_stop" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await bg1.services({ command: "bgantry_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx1.services({ command: "left_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx1.services({ command: "go_to_homefl" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        const run2 = async () => {
            await bc1.sleep(5000);
            let res = await bc1.services({ command: "drain_open" });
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
            let res = await bg2.services({ command: "blender_stop" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await bg2.services({ command: "bgantry_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx2.services({ command: "right_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx2.services({ command: "go_to_homefr" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        const run2 = async () => {
            await bc2.sleep(5000);
            let res = await bc2.services({ command: "drain_open" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        await Promise.all([run1(), run2()]);
        machineStatus.section2 = true;
    }

    let is_liquid = false;

    const liq_sec = async (liq, section) => {
        await l1.sleep(3000);
        try {
            liq.section = section;
            let res = await liq.services({ command: "get_Liq_lms" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res.response_name !== "Command Completed") {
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

    await Promise.all([run_reset_section1(), run_reset_section2(), liq_sec(l1, "HomingL"), liq_sec(l2, "HomingL"), liq_sec(l4, "HomingL"), liq_sec(l6, "HomingL")]);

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
        // await led(1, 2);
        await sleep(2000);
        // await led(2, 2);
        await sleep(2000);
    } else if ((machineStatus.section1 === false && machineStatus.section2 === true) || (machineStatus.section1 === true && machineStatus.section2 === false)) {
        wsSend("error_logs", { message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` });
        console.log("error_logs", JSON.stringify({ message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` }));
        if (machineStatus.section2 === true) {
            // await led(1, 2);
            await sleep(2000);
            // await led(2, 1);
            await sleep(2000);
        } else if (machineStatus.section1 === true) {
            // await led(1, 1);
            await sleep(2000);
            // await led(2, 2);
            await sleep(2000);
        }
    } else {
        wsSend("error_logs", { message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}\n You Can Use the Machine to it's Full Potential` });
        console.log("error_logs", JSON.stringify({ message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}\n You Can Use the Machine to it's Full Potential` }));
        // await led(1, 1);
        await sleep(2000);
        // await led(2, 1);
        await sleep(2000);
    }
}

async function liquids(task, section) {

    async function liquid1() {
        const recipe_l = x_z_data[task];
        if (recipe_l.liquids[0].weight !== 0) {
            console.log(section, ' -> Liquid 1 Water M: ', process.env.mWATER);
            console.log(section, ' -> Liquid 1 Water C: ', process.env.cWATER);
            console.log(section, ' -> Liquid 1 Water Weight: ', recipe_l["water"]);
            console.log(section, ' -> Doing Liquid 1 Run Pulse', recipe_l.liquids[0].weight);
            l1.section = section;
            let res = await l1.services({ command: "stepper_motor_run_volume", speed: `${recipe_l.liquids[0].speed}`, steps: `${recipe_l.liquids[0].weight}`, direction: "0", duration: "30000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }
    }

    async function liquid2() {
        const recipe_l = x_z_data[task];
        if (recipe_l.liquids[1].weight !== 0) {
            console.log(section, ' -> Liquid 2 CoolM M: ', process.env.mCOOLM);
            console.log(section, ' -> Liquid 2 CoolM C: ', process.env.cCOOLM);
            console.log(section, ' -> Liquid 2 CoolM Weight: ', recipe_l["koolm"]);
            console.log(section, ' -> Doing Liquid 2 Run Pulse', recipe_l.liquids[1].weight);
            l2.section = section;
            let res = await l2.services({ command: "stepper_motor_run_volume", speed: `${recipe_l.liquids[1].speed}`, steps: `${recipe_l.liquids[1].weight}`, direction: "0", duration: "30000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }
    }

    async function liquid4() {
        const recipe_l = x_z_data[task];
        if (recipe_l.liquids[3].weight !== 0) {
            console.log(section, ' -> Liquid 4 Milk M: ', process.env.mMILK);
            console.log(section, ' -> Liquid 4 Milk C: ', process.env.cMILK);
            console.log(section, ' -> Liquid 4 Milk Weight: ', recipe_l["milk"]);
            console.log(section, ' -> Doing Liquid 4 Run Pulse', recipe_l.liquids[3].weight);
            l4.section = section;
            let res = await l4.services({ command: "stepper_motor_run_volume", speed: `${recipe_l.liquids[3].speed}`, steps: `${recipe_l.liquids[3].weight}`, direction: "0", duration: "30000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }
    }

    async function liquid6() {
        const recipe_l = x_z_data[task];
        if (recipe_l.liquids[5].weight !== 0) {
            console.log(section, ' -> Liquid 6 CURD M: ', process.env.mCURD);
            console.log(section, ' -> Liquid 6 CURD C: ', process.env.cCURD);
            console.log(section, ' -> Liquid 6 CURD Weight: ', recipe_l["curd"]);
            console.log(section, ' -> Doing Liquid 6 Run Pulse', recipe_l.liquids[5].weight);
            l6.section = section;
            let res = await l6.services({ command: "stepper_motor_run_volume", speed: `${recipe_l.liquids[5].speed}`, steps: `${recipe_l.liquids[5].weight}`, direction: "0", duration: "30000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }
    }

    await Promise.all([liquid1(), liquid2(), liquid4(), liquid6()]);
}

async function blending(task, section, blender) {
    blender.section = section;
    let res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "85" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "blender_start" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto_with_steps", speed: "150", given_position: "140", delay: "500", steps: "10" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(5000);

    res = await blender.services({ command: "bgantry_goto_with_steps", speed: "150", given_position: "80", delay: "0", steps: "10" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(2000);

    res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "140" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "blender_stop" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "60" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(2000);

    res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "85" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "blender_start" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "140" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_goto", speed: "150", given_position: "80" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "blender_stop" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);
}

async function blender_clean1(section, bc) {
    console.log(section, ' -> Cleaning Module Close Drain');
    let res = await bc.do_bc_closedrain();
    if (res === 0) {
        console.log(section, ' -> Cleaning Module Close Drain Error');
        throw new Error(" -> Problem in Cleaning Close Drain");
    }
    console.log(section, ' -> Cleaning Module Close Drain Done');
    console.log();

    console.log(section, ' -> Doing Cleaning Pump ON');
    res = await bc.do_bc_pump(6000);
    if (res === 0) {
        console.log(section, ' -> Doing Cleaning Pump ON Error');
        throw new Error(" -> Problem in Cleaning Pump On");
    }
    console.log(section, ' -> Doing Cleaning Pump ON Done');
    console.log();
}

async function blender_clean2(section, cleaning, blender, isClean = false) {
    blender.section = section;
    cleaning.section = section;

    let res = await blender.services({ command: "bgantry_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "set_mode", mode: "1" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.services({ command: "bgantry_clean" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    const r1 = async () => {
        await cleaning.sleep(2000);
        let res = await cleaning.services({ command: "drain_close" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await cleaning.sleep(6000);

        res = await cleaning.services({ command: "drain_open" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const r2 = async () => {
        await blender.sleep(5000);
        let res = await blender.services({ command: "blender_run_timed", "time_ms": "10000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const r3 = async () => {
        let res = await cleaning.services({ command: "pump_run_timed", "time_ms": "5000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    await Promise.all([r1(), r2(), r3()]);

    res = await blender.services({ command: "bgantry_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);
}

async function led(station, color) {
    try {
        await axios.get(`http://${process.env.INDICATOR}/set_color?station=${station}&color=${color}`, { timeout: 5000 });
    } catch (e) {
        console.log(e.message);
        console.log("Error Occured For LED's");
    }
}

async function recipe_section1() {
    await waitForValueChange(section1, true, 9000000000000);
    await waitForValueChange(liquidPlatform, false, 9000000000000);
    refx1.section = "Section1";
    liquidPlatform.flag = true;

    let res = await refx1.services({ command: "right_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    machineOrders.stage1 = "Liquid Dispensing";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1 });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1 }));
    try {
        await liquids(machineOrders.section1, 'Section1');
    } catch (e) {
        console.log(e.message);
        throw new Error("Section1 -> Liquids Dispensing Error");
    }

    res = await refx1.services({ command: "jog_left", speed: "6000", acceleration: "6000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    liquidPlatform.flag = false;
    wsSend("station1", {
        stage: "Blending", drinkName: machineOrders.section1,
        "Milk": x_z_data[machineOrders.section1]["milk"],
        "Water": x_z_data[machineOrders.section1]["water"],
        "Curd": x_z_data[machineOrders.section1]["curd"],
        "Cool-M": x_z_data[machineOrders.section1]["koolm"]
    });
    console.log(`"station1", {
        stage: "Blending", drinkName: machineOrders.section1,
        "Milk": x_z_data[machineOrders.section1]["milk"],
        "Water": x_z_data[machineOrders.section1]["water"],
        "Curd": x_z_data[machineOrders.section1]["curd"],
        "Cool-M": x_z_data[machineOrders.section1]["koolm"]
    }`);
    try {
        if (machineOrders.section1 !== "Priming") {
            await Promise.all([blending(machineOrders.section1, 'Section1', bg1)/*, blender_clean1("Section1", bc1)*/]);
        }
    } catch (e) {
        console.log(e.message);
        throw new Error("Section1 -> Blending1 Pattern Error");
    }

    // await led(1, 3);

    res = await refx1.services({ command: "go_to_homefl" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await refx1.services({ command: "emergency_stop" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    machineOrders.stage1 = "Order Completed";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1 });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1 }));

    const wait_for_glass_pick = async () => {
        while (true) {
            let res = await refx1.services({ command: "get_glass_ir_state" });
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
        await Promise.all([blender_clean2("Section1", bc1, bg1)/*, wait_for_glass_pick()*/]);
    } else {
        await Promise.all([wait_for_glass_pick()]);
    }

    res = await refx1.services({ command: "disable_driver" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    section1.flag = false;
    machineOrders.stage1 = "Clear";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1 });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1 }));
    machineOrders.section1 = "";
    // await led(1, 1);
}

async function recipe_section2() {
    await waitForValueChange(section2, true, 9000000000000);
    await waitForValueChange(liquidPlatform, false, 9000000000000);
    refx2.section = "Section2";
    liquidPlatform.flag = true;

    let res = await refx2.services({ command: "left_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    machineOrders.stage2 = "Liquid Dispensing";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 });
    console.log("station2", JSON.stringify({ stage: machineOrders.stage2, drinkName: machineOrders.section2 }));
    try {
        await liquids(machineOrders.section2, 'Section2');
    } catch (e) {
        console.log(e.message);
        throw new Error("Liquids Dispensing Error");
    }

    res = await refx2.services({ command: "jog_right", speed: "6000", acceleration: "6000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    liquidPlatform.flag = false;
    wsSend("station2", {
        stage: "Blending", drinkName: machineOrders.section2,
        "Milk": x_z_data[machineOrders.section2]["milk"],
        "Water": x_z_data[machineOrders.section2]["water"],
        "Curd": x_z_data[machineOrders.section2]["curd"],
        "Cool-M": x_z_data[machineOrders.section2]["koolm"]
    });
    console.log(`"station2", {
        stage: "Blending", drinkName: machineOrders.section2,
        "Milk": x_z_data[machineOrders.section2]["milk"],
        "Water": x_z_data[machineOrders.section2]["water"],
        "Curd": x_z_data[machineOrders.section2]["curd"],
        "Cool-M": x_z_data[machineOrders.section2]["koolm"]
    }`);
    try {
        if (machineOrders.section2 !== "Priming") {
            await Promise.all([blending(machineOrders.section2, 'Section2', bg2)/*, blender_clean1("Section2", bc2)*/]);
        }
    } catch (e) {
        console.log(e.message);
        throw new Error("Section2 -> Blending2 Pattern Error");
    }

    // await led(2, 3);


    res = await refx2.services({ command: "go_to_homefr" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await refx2.services({ command: "emergency_stop" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    machineOrders.stage2 = "Order Completed";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 });
    console.log("station2", JSON.stringify({ stage: machineOrders.stage2, drinkName: machineOrders.section2 }));

    const wait_for_glass_pick = async () => {
        while (true) {
            let res = await refx2.services({ command: "get_glass_ir_state" });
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
        await Promise.all([blender_clean2("Section2", bc2, bg2)/*, wait_for_glass_pick()*/]);
    } else {
        await Promise.all([wait_for_glass_pick()]);
    }

    res = await refx2.services({ command: "disable_driver" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    section2.flag = false;
    machineOrders.stage2 = "Clear";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 });
    console.log(`"station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 }`);
    machineOrders.section2 = "";
    // await led(2, 1);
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
                            // await blender_clean1("Section1", bc1);
                            await blender_clean2("Blender Cleaning1", bc1, bg1, true);
                        } catch (e) {
                            console.log(e.message);
                            machineStatus.section1 = false;
                        }
                    }
                }

                const clean_blender2 = async () => {
                    if (machineStatus.section2 === true) {
                        try {
                            // await blender_clean1("Section2", bc2);
                            await blender_clean2("Blender Cleaning2", bc2, bg2, true);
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
            } else if (x_z_data.hasOwnProperty(machineTask.task) && machineStatus.default === true) {
                if ((machineStatus.section1 === false || machineStatus.section2 === false) && (machineOrders.section1 !== "" || machineOrders.section2 !== "")) {
                    wsSend("error_logs", { message: "Only 1 Section is Active" });
                    console.log(`"error_logs", { message: "Only 1 Section is Active" }`);
                    await sleep(3000);
                    wsSend("scanned-sachet", { drinkName: machineTask.task, id: machineTask.task });
                    console.log("scanned-sachet", JSON.stringify({ drinkName: machineTask.task, id: machineTask.task }));
                    machineTask.task = "";
                    machineTask.flag = false;
                    continue;
                } else if ((machineStatus.section1 === true && machineStatus.section2 === true) && (machineOrders.section1 !== "" && machineOrders.section2 !== "")) {
                    wsSend("error_logs", { message: "Both Sections are Occupied" });
                    console.log(`"error_logs", { message: "Both Sections are Occupied" }`);
                    await sleep(3000);
                    wsSend("scanned-sachet", { drinkName: machineTask.task, id: machineTask.task });
                    console.log("scanned-sachet", JSON.stringify({ drinkName: machineTask.task, id: machineTask.task }));
                    machineTask.task = "";
                    machineTask.flag = false;
                    continue;
                }

                if (machineStatus.section1 === true && machineOrders.section1 === "" && choose.section1 === true) {
                    refx1.section = "Section1";
                    choose.section1 = false;
                    let res = await refx1.services({ command: "get_platform_ir_state" });
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                    check_res(res);

                    if (res.response_reason === "{REF1,RPIR,0}") {
                        let res = await refx1.services({ command: "left_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx1.services({ command: "go_to_homefl" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    machineOrders.section1 = machineTask.task;
                    section1.flag = true;
                    machineOrders.stage1 = "Order Accepted";
                    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1 });
                    console.log(`"station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1 }`);
                    // await led(1, 2);
                    spawn(`echo "Incoming Order S1:- ${machineOrders.section1}" | ts '%d-%m-%Y %H:%M:%S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                    if (machineOrders.section1 !== "Priming" && machineOrders.section1 !== "Glass Clean") {
                        sendToSheet.data.push(machineOrders.section1);
                        sendToSheet.flag = true;
                    }

                    // res = await refx1.services({ command: "get_glass_ir_state" });
                    // console.log(`Outer: ${JSON.stringify(res)}\n`);
                    // check_res(res);
                    // if (res.response_reason !== "{REF1,RGIR,1}") {
                    //     wsSend("error", { message: "Section1 -> Glass Not Detected" });
                    //     console.log(`"error", { message: "Section1 -> Glass Not Detected" }`);
                    // } else if (res.response_reason === "{REF1,RGIR,1}") {
                    //     machineOrders.section1 = machineTask.task;
                    //     section1.flag = true;
                    //     machineOrders.stage1 = "Order Accepted";
                    //     wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1 });
                    //     console.log(`"station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1 }`);
                    //     // await led(1, 2);
                    //     spawn(`echo "Incoming Order S1:- ${machineOrders.section1}" | ts '%d-%m-%Y %H:%M:%S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                    //     if (machineOrders.section1 !== "Priming" && machineOrders.section1 !== "Glass Clean") {
                    //         sendToSheet.data.push(machineOrders.section1);
                    //         sendToSheet.flag = true;
                    //     }
                    // } else {
                    //     wsSend("error", { message: "Section1 -> Unknown Error" });
                    //     console.log(`"error", { message: "Section1 -> Unknown Error" }`);
                    // }
                } else if (machineStatus.section2 === true && machineOrders.section2 === "" && choose.section2 === true) {
                    choose.section2 = false;
                    refx2.section = "Section2";
                    let res = await refx2.services({ command: "get_platform_ir_state" });
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                    check_res(res);

                    if (res.response_reason === "{REF2,RPIR,0}") {
                        let res = await refx2.services({ command: "right_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx2.services({ command: "go_to_homefr" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    machineOrders.section2 = machineTask.task;
                    section2.flag = true;
                    machineOrders.stage2 = "Order Accepted";
                    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 });
                    console.log(`"station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 }`);
                    // await led(2, 2);
                    spawn(`echo "Incoming Order S2:- ${machineOrders.section2}" | ts '%d-%m-%Y %H:%M:%S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                    if (machineOrders.section1 !== "Priming" && machineOrders.section1 !== "Glass Clean") {
                        sendToSheet.data.push(machineOrders.section2);
                        sendToSheet.flag = true;
                    }

                    // res = await refx2.services({ command: "get_glass_ir_state" });
                    // console.log(`Outer: ${JSON.stringify(res)}\n`);
                    // check_res(res);
                    // if (res.response_reason !== "{REF2,RGIR,1}") {
                    //     wsSend("error", { message: "Section2 -> Glass Not Detected" });
                    //     console.log(`"error", { message: "Section2 -> Glass Not Detected" }`);
                    // } else if (res.response_reason === "{REF2,RGIR,1}") {
                    //     machineOrders.section2 = machineTask.task;
                    //     section2.flag = true;
                    //     machineOrders.stage2 = "Order Accepted";
                    //     wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 });
                    //     console.log(`"station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 }`);
                    //     // await led(2, 2);
                    //     spawn(`echo "Incoming Order S2:- ${machineOrders.section2}" | ts '%d-%m-%Y %H:%M:%S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                    //     if (machineOrders.section1 !== "Priming" && machineOrders.section1 !== "Glass Clean") {
                    //         sendToSheet.data.push(machineOrders.section2);
                    //         sendToSheet.flag = true;
                    //     }
                    // } else {
                    //     wsSend("error", { message: "Section2 -> Unknown Error" });
                    //     console.log(`"error", { message: "Section2 -> Unknown Error" }`);
                    // }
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
    // await led(1, 2);
    await sleep(2000);
    // await led(2, 2);


    const run_recipe_section1 = async () => {
        while (true) {
            try {
                await recipe_section1();
            } catch (e) {
                const reset1_small = async () => {
                    bg1.section = "Homing1";
                    refx1.section = "Homing1";
                    bc1.section = "Homing1";

                    const run1 = async () => {
                        let res = await bg1.services({ command: "blender_stop" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await bg1.services({ command: "bgantry_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx1.services({ command: "left_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx1.services({ command: "go_to_homefl" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    const run2 = async () => {
                        let res = await bc1.services({ command: "drain_open" });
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
                    bg2.section = "Homing2";
                    refx2.section = "Homing2";
                    bc2.section = "Homing2";

                    const run1 = async () => {
                        let res = await bg2.services({ command: "blender_stop" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await bg2.services({ command: "bgantry_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx2.services({ command: "right_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx2.services({ command: "go_to_homefr" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    const run2 = async () => {
                        let res = await bc2.services({ command: "drain_open" });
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

// process.on('SIGTERM', async() => {
//     if (refx1.port && refx1.isConnected) {
//         refx1.port.close();
//     }
//     if (refx2.port && refx2.isConnected) {
//         refx2.port.close();
//     }
//     if (l1.port && l1.isConnected) {
//         l1.port.close();
//     }
//     if (l2.port && l2.isConnected) {
//         l2.port.close();
//     }
//     if (l4.port && l4.isConnected) {
//         l4.port.close();
//     }
//     if (l6.port && l6.isConnected) {
//         l6.port.close();
//     }
//     if (bg1.port && bg1.isConnected) {
//         bg1.port.close();
//     }
//     if (bg2.port && bg2.isConnected) {
//         bg2.port.close();
//     }
//     if (bc1.port && bc1.isConnected) {
//         bc1.port.close();
//     }
//     if (bc2.port && bc2.isConnected) {
//         bc2.port.close();
//     }
//     await sleep(5000);
//     process.exit();
// });

// process.on('SIGINT', async() => {
//     if (refx1.port && refx1.isConnected) {
//         refx1.port.close();
//     }
//     if (refx2.port && refx2.isConnected) {
//         refx2.port.close();
//     }
//     if (l1.port && l1.isConnected) {
//         l1.port.close();
//     }
//     if (l2.port && l2.isConnected) {
//         l2.port.close();
//     }
//     if (l4.port && l4.isConnected) {
//         l4.port.close();
//     }
//     if (l6.port && l6.isConnected) {
//         l6.port.close();
//     }
//     if (bg1.port && bg1.isConnected) {
//         bg1.port.close();
//     }
//     if (bg2.port && bg2.isConnected) {
//         bg2.port.close();
//     }
//     if (bc1.port && bc1.isConnected) {
//         bc1.port.close();
//     }
//     if (bc2.port && bc2.isConnected) {
//         bc2.port.close();
//     }
//     await sleep(5000);
//     process.exit();
// });

// process.on('null', async() => {
//     if (refx1.port && refx1.isConnected) {
//         refx1.port.close();
//     }
//     if (refx2.port && refx2.isConnected) {
//         refx2.port.close();
//     }
//     if (l1.port && l1.isConnected) {
//         l1.port.close();
//     }
//     if (l2.port && l2.isConnected) {
//         l2.port.close();
//     }
//     if (l4.port && l4.isConnected) {
//         l4.port.close();
//     }
//     if (l6.port && l6.isConnected) {
//         l6.port.close();
//     }
//     if (bg1.port && bg1.isConnected) {
//         bg1.port.close();
//     }
//     if (bg2.port && bg2.isConnected) {
//         bg2.port.close();
//     }
//     if (bc1.port && bc1.isConnected) {
//         bc1.port.close();
//     }
//     if (bc2.port && bc2.isConnected) {
//         bc2.port.close();
//     }
//     await sleep(5000);
//     process.exit();
// });