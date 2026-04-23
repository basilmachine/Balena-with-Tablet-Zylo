"use strict";

const axios = require("axios");
const { spawn } = require("child_process");
const waitForValueChange = require("../modules_connect/modules_connect");
const SerialPortHandler = require('../SerialStructure/serialCommunication');
const express = require('express');
const WebSocket = require("ws");
const app = express();
const { waitForMessageWS, wss } = require("../websocket/web_socket_server");

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const wsSend = (event, data) => {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ event, data }));
        }
    });
}

function check_res(res) {
    if (res.result === "Error") {
        console.log("Exiting");
        console.log(`${JSON.stringify(res)}`);
        throw new Error(`${JSON.stringify(res)}`);
    }
}

const refx = new SerialPortHandler('REFX', 115200, 'Connecting'); // Replace with your port
const liq = new SerialPortHandler('LIQ', 115200, "Connecting"); // Replace with your port
const b1c1 = new SerialPortHandler('B1C1', 115200, "Connecting"); // Replace with your port
const b2c2 = new SerialPortHandler('B2C2', 115200, "Connecting"); // Replace with your port

let choose = {
    section1: false,
    section2: false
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

app.get('/close_ws', async (req, res) => {
    wss.clients.forEach((client) => {
        client.close();
    });
    res.status(200).send('OK');
});

app.get('/getUserId', async (req, res) => {
    console.log('Check User ID');
    res.status(200).send(`${process.env.Client}`);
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
    if (machineTask.flag === false && machineStatus.section1 === true) {
        console.log(`Section1: Recipe: ${JSON.stringify(req.query)}`);
        machineTask.task = req.query;
        machineTask.flag = true;
        choose.section1 = true;
        choose.section2 = false;
        res.status(200).send("OK");
    } else if (machineStatus.section1 === false) {
        wsSend("error_logs", { message: "Section1 not Active" });
        console.log(`"error_logs", { message: "Section1 not Active" }`);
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
    if (machineTask.flag === false && machineStatus.section2 === true) {
        console.log(`Section2: Recipe: ${JSON.stringify(req.query)}`);
        if (req.query.recipe === 'Glass Clean') {
            req.query.Water = '350';
        }
        machineTask.task = req.query;
        machineTask.flag = true;
        choose.section2 = true;
        choose.section1 = false;
        res.status(200).send("OK");
    } else if (machineStatus.section2 === false) {
        wsSend("error_logs", { message: "Section2 not Active" });
        console.log(`"error_logs", { message: "Section2 not Active" }`);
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
        let resp = await liq.writeData(JSON.stringify({ command: "enable_driver" }));
        if (resp.result === "Error") {
            console.log("Priming -> Enabling Driver Error");
            wsSend("error_logs", { message: `Priming -> Enabling Driver Error` });
        }
        if (req.query.liqNum === "1") {
            if (req.query.liqAction === "start") {
                console.log("Priming", ' -> Doing Liquid 1 Start');
                let resp = await liq.writeData(JSON.stringify({ command: "individual_run_time_1", dur: "20" }));
                if (resp.result === "Error") {
                    console.log("Priming", ' -> Doing Liquid 1 Start Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 1 Start Error` });
                }
                console.log("Priming", ' -> Doing Liquid 1 Start Done');
                console.log();
            } else if (req.query.liqAction === "stop") {
                console.log("Priming", ' -> Doing Liquid 1 Stop');
                let resp = await liq.writeData(JSON.stringify({ command: "individual_stop_1" }));
                if (resp.result === "Error") {
                    console.log("Priming", ' -> Doing Liquid 1 Stop Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 1 Stop Error` });
                }
                console.log("Priming", ' -> Doing Liquid 1 Stop Done');
                console.log();
            }
        } else if (req.query.liqNum === "2") {
            if (req.query.liqAction === "start") {
                console.log("Priming", ' -> Doing Liquid 2 Start');
                let resp = await liq.writeData(JSON.stringify({ command: "individual_run_time_2", dur: "20" }));
                if (resp.result === "Error") {
                    console.log("Priming", ' -> Doing Liquid 2 Start Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 2 Start Error` });
                }
                console.log("Priming", ' -> Doing Liquid 2 Start Done');
                console.log();
            } else if (req.query.liqAction === "stop") {
                console.log("Priming", ' -> Doing Liquid 2 Stop');
                let resp = await liq.writeData(JSON.stringify({ command: "individual_stop_2" }));
                if (resp.result === "Error") {
                    console.log("Priming", ' -> Doing Liquid 2 Stop Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 2 Stop Error` });
                }
                console.log("Priming", ' -> Doing Liquid 2 Stop Done');
                console.log();
            }
        } else if (req.query.liqNum === "3") {
            if (req.query.liqAction === "start") {
                console.log("Priming", ' -> Doing Liquid 3 Start');
                let resp = await liq.writeData(JSON.stringify({ command: "individual_run_time_3", dur: "20" }));
                if (resp.result === "Error") {
                    console.log("Priming", ' -> Doing Liquid 3 Start Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 3 Start Error` });
                }
                console.log("Priming", ' -> Doing Liquid 3 Start Done');
                console.log();
            } else if (req.query.liqAction === "stop") {
                console.log("Priming", ' -> Doing Liquid 3 Stop');
                let resp = await liq.writeData(JSON.stringify({ command: "individual_stop_3" }));
                if (resp.result === "Error") {
                    console.log("Priming", ' -> Doing Liquid 3 Stop Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 3 Stop Error` });
                }
                console.log("Priming", ' -> Doing Liquid 3 Stop Done');
                console.log();
            }
        } else if (req.query.liqNum === "4") {
            if (req.query.liqAction === "start") {
                console.log("Priming", ' -> Doing Liquid 4 Start');
                let resp = await liq.writeData(JSON.stringify({ command: "individual_run_time_4", dur: "20" }));
                if (resp.result === "Error") {
                    console.log("Priming", ' -> Doing Liquid 4 Start Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 4 Start Error` });
                }
                console.log("Priming", ' -> Doing Liquid 4 Start Done');
                console.log();
            } else if (req.query.liqAction === "stop") {
                console.log("Priming", ' -> Doing Liquid 4 Stop');
                let resp = await liq.writeData(JSON.stringify({ command: "individual_stop_4" }));
                if (resp.result === "Error") {
                    console.log("Priming", ' -> Doing Liquid 4 Stop Error');
                    wsSend("error_logs", { message: `Priming -> Doing Liquid 4 Stop Error` });
                }
                console.log("Priming", ' -> Doing Liquid 4 Stop Done');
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

async function reset(id) {
    await refx.combine_commands({ command: "sc_1", col: "2" });
    await refx.combine_commands({ command: "sc_2", col: "2" });
    wsSend("station1", { stage: "Clear", drinkName: "" });
    wsSend("station2", { stage: "Clear", drinkName: "" });
    console.log(`"station1", { stage: "Clear", drinkName: "" }`);
    console.log(`"station2", { stage: "Clear", drinkName: "" }`);
    const reset_section1 = async () => {
        b1c1.section = "Homing1";
        refx.section = "Homing1";
        b1c1.section = "Homing1";

        const run1 = async () => {
            let res = await b1c1.combine_commands({ mod: "BL", command: "blender_stop" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await b1c1.combine_commands({ mod: "BL", command: "bgantry_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx.combine_commands({ command: "lh_1" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx.combine_commands({ command: "gtil_1" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        const run2 = async () => {
            await b1c1.sleep(5000);
            let res = await b1c1.combine_commands({ mod: "CL", command: "drain_open" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        await Promise.all([run1(), run2()]);

        machineStatus.section1 = true;
    }

    const reset_section2 = async () => {
        b2c2.section = "Homing2";
        b2c2.section = "Homing2";
        refx.section = "Homing2";

        const run1 = async () => {
            let res = await b2c2.combine_commands({ mod: "BL", command: "blender_stop" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await b2c2.combine_commands({ mod: "BL", command: "bgantry_home" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx.combine_commands({ command: "rh_2" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await refx.combine_commands({ command: "gtir_2" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        const run2 = async () => {
            await b2c2.sleep(5000);
            let res = await b2c2.combine_commands({ mod: "CL", command: "drain_open" });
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
            let res = await liq.combine_commands({ command: "disable_driver" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res.result === "Error") {
                is_liquid = true;
            }
            check_res(res);
        } catch (e) {
            console.log("HomingL ->", e.message);
            await axios.put(`http://localhost:3000/activity_logger/${id}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${e.message}`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
            await axios.put(`http://localhost:3000/activity_logger/${id}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
            is_liquid = true;
        }
    }

    const run_reset_section1 = async () => {
        try {
            await reset_section1();
        } catch (e) {
            let res = await refx.combine_commands({ command: "dd_1" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
            console.log("Homing1 ->", e.message);
            machineStatus.section1 = false;
            console.log(machineStatus);
            await axios.put(`http://localhost:3000/activity_logger/${id}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${e.message}`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
            await axios.put(`http://localhost:3000/activity_logger/${id}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
        }
    }

    const run_reset_section2 = async () => {
        try {
            await reset_section2();
        } catch (e) {
            let res = await refx.combine_commands({ command: "dd_2" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
            console.log("Homing2 ->", e.message);
            machineStatus.section2 = false;
            console.log(machineStatus);
            await axios.put(`http://localhost:3000/activity_logger/${id}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${e.message}`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
            await axios.put(`http://localhost:3000/activity_logger/${id}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
        }
    }

    await Promise.all([run_reset_section1(), run_reset_section2(), liq_sec(liq, "HomingL")]);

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
        await refx.combine_commands({ command: "sc_1", col: "2" });
        await refx.combine_commands({ command: "sc_2", col: "2" });
    } else if ((machineStatus.section1 === false && machineStatus.section2 === true) || (machineStatus.section1 === true && machineStatus.section2 === false)) {
        wsSend("error_logs", { message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` });
        console.log("error_logs", JSON.stringify({ message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}.\n To Activate all Sections Press Kill Switch and hold for 10 Seconds\n Now Unpress the Kill Switch and wait for 15 Seconds\n After this Run Homing Process from Utilities Section` }));
        if (machineStatus.section2 === true) {
            await refx.combine_commands({ command: "sc_1", col: "2" });
            await refx.combine_commands({ command: "sc_2", col: "1" });
        } else if (machineStatus.section1 === true) {
            await refx.combine_commands({ command: "sc_1", col: "1" });
            await refx.combine_commands({ command: "sc_2", col: "2" });
        }
    } else {
        wsSend("error_logs", { message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}\n You Can Use the Machine to it's Full Potential` });
        console.log("error_logs", JSON.stringify({ message: `Homing Completed.\n Section1 ${machineStatus.section1 === false ? "Inactive" : "Active"} Section2 ${machineStatus.section2 === false ? "Inactive" : "Active"}\n You Can Use the Machine to it's Full Potential` }));
        await refx.combine_commands({ command: "sc_1", col: "1" });
        await refx.combine_commands({ command: "sc_2", col: "1" });
    }

}

async function liquids(task, section) {
    liq.section = section;

    async function liquid1() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL1) * Number(recipe_l.L1)) + Number(process.env.cL1));
        if (Number(recipe_l.L1) > 0) {
            console.log(section, ' -> L1 M: ', process.env.mL1);
            console.log(section, ' -> L1 C: ', process.env.cL1);
            console.log(section, ' -> L1 Weight: ', recipe_l.L1);
            console.log(section, ' -> Doing L1 Run Pulse', steps);

            let res = await liq.combine_commands({ command: "individual_run_volume_1", pul: `${steps}`, dur: "45" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "L1 Dispensing Error" });
            check_res(res);
        }
    }

    async function liquid2() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL2) * Number(recipe_l.L2)) + Number(process.env.cL2));
        if (Number(recipe_l.L2) > 0) {
            console.log(section, ' -> L2 M: ', process.env.mL2);
            console.log(section, ' -> L2 C: ', process.env.cL2);
            console.log(section, ' -> L2 Weight: ', recipe_l.L2);
            console.log(section, ' -> Doing L2 Run Pulse', steps);
            let res = await liq.combine_commands({ command: "individual_run_volume_2", pul: `${steps}`, dur: "45" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "L2 Dispensing Error" });
            check_res(res);
        }
    }

    async function liquid3() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL3) * Number(recipe_l.L3)) + Number(process.env.cL3));
        if (Number(recipe_l.L3) > 0) {
            console.log(section, ' -> L3 M: ', process.env.mL3);
            console.log(section, ' -> L3 C: ', process.env.cL3);
            console.log(section, ' -> L3 Weight: ', recipe_l.L3);
            console.log(section, ' -> Doing L3 Run Pulse', steps);
            let res = await liq.combine_commands({ command: "individual_run_volume_3", pul: `${steps}`, dur: "45" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "L3 Dispensing Error" });
            check_res(res);
        }
    }

    async function liquid4() {
        const recipe_l = task;
        const steps = parseInt(Math.ceil((Number(process.env.mL4) * Number(recipe_l.L4)) + Number(process.env.cL4)));
        if (Number(recipe_l.L4) > 0) {
            console.log(section, ' -> L4 M: ', process.env.mL4);
            console.log(section, ' -> L4 C: ', process.env.cL4);
            console.log(section, ' -> L4 Weight: ', recipe_l.L4);
            console.log(section, ' -> Doing L4 Run Pulse', steps);
            let res = await liq.combine_commands({ command: "individual_run_volume_4", pul: `${steps}`, dur: "45" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "L4 Dispensing Error" });
            check_res(res);
        }
    }

    async function liquid5() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL5) * Number(recipe_l.L5)) + Number(process.env.cL5));
        if (Number(recipe_l.L5) > 0) {
            console.log(section, ' -> L5 M: ', process.env.mL5);
            console.log(section, ' -> L5 C: ', process.env.cL5);
            console.log(section, ' -> L5 Weight: ', recipe_l.L5);
            console.log(section, ' -> Doing L5 Run Pulse', steps);
            let res = await liq.combine_commands({ command: "individual_run_volume_5", pul: `${steps}`, dur: "45" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "L5 Dispensing Error" });
            check_res(res);
        }
    }

    async function liquid6() {
        const recipe_l = task;
        const steps = parseInt((Number(process.env.mL6) * Number(recipe_l.L6)) + Number(process.env.cL6));
        if (Number(recipe_l.L6) > 0) {
            console.log(section, ' -> L6 M: ', process.env.mL6);
            console.log(section, ' -> L6 C: ', process.env.cL6);
            console.log(section, ' -> L6 Weight: ', recipe_l.L6);
            console.log(section, ' -> Doing L6 Run Pulse', steps);
            let res = await liq.combine_commands({ command: "individual_run_volume_6", pul: `${steps}`, dur: "45" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            if (res === "Error") wsSend("error_logs", { message: "L6 Dispensing Error" });
            check_res(res);
        }
    }

    // async function liquid7() {
    //     const recipe_l = task;
    //     const steps = parseInt((Number(process.env.mL7) * Number(recipe_l.L7)) + Number(process.env.cL7));
    //     if (Number(recipe_l.L7) > 0) {
    //         console.log(section, ' -> L7 M: ', process.env.mL7);
    //         console.log(section, ' -> L7 C: ', process.env.cL7);
    //         console.log(section, ' -> L7 Weight: ', recipe_l.L7);
    //         console.log(section, ' -> Doing L7 Run Pulse', steps);
    //         l12.section = section;
    //         let res = await l78.combine_commands({ mod: "L7", command: "stepper_motor_run_volume_L7", speed: "9500", steps: `${steps}`, direction: "0", duration: "45000" });
    //         console.log(`Outer: ${JSON.stringify(res)}\n`);
    //         if (res === "Error") wsSend("error_logs", { message: "L7 Dispensing Error" });
    //         check_res(res);
    //     }
    // }

    // async function liquid8() {
    //     const recipe_l = task;
    //     const steps = parseInt((Number(process.env.mL8) * Number(recipe_l.L8)) + Number(process.env.cL8));
    //     if (Number(recipe_l.L8) > 0) {
    //         console.log(section, ' -> L8 M: ', process.env.mL8);
    //         console.log(section, ' -> L8 C: ', process.env.cL8);
    //         console.log(section, ' -> L8 Weight: ', recipe_l.L8);
    //         console.log(section, ' -> Doing L8 Run Pulse', steps);
    //         l12.section = section;
    //         let res = await l78.combine_commands({ mod: "L8", command: "stepper_motor_run_volume_L8", speed: "9500", steps: `${steps}`, direction: "0", duration: "45000" });
    //         console.log(`Outer: ${JSON.stringify(res)}\n`);
    //         if (res === "Error") wsSend("error_logs", { message: "L8 Dispensing Error" });
    //         check_res(res);
    //     }
    // }

    // async function liquid9() {
    //     const recipe_l = task;
    //     const steps = parseInt((Number(process.env.mL9) * Number(recipe_l.L9)) + Number(process.env.cL9));
    //     if (Number(recipe_l.L9) > 0) {
    //         console.log(section, ' -> L9 M: ', process.env.mL9);
    //         console.log(section, ' -> L9 C: ', process.env.cL9);
    //         console.log(section, ' -> L9 Weight: ', recipe_l.L9);
    //         console.log(section, ' -> Doing L9 Run Pulse', steps);
    //         l12.section = section;
    //         let res = await l910.combine_commands({ mod: "L9", command: "stepper_motor_run_volume_L9", speed: "9500", steps: `${steps}`, direction: "0", duration: "45000" });
    //         console.log(`Outer: ${JSON.stringify(res)}\n`);
    //         if (res === "Error") wsSend("error_logs", { message: "L9 Dispensing Error" });
    //         check_res(res);
    //     }
    // }

    // async function liquid10() {
    //     const recipe_l = task;
    //     const steps = parseInt((Number(process.env.mL10) * Number(recipe_l.L10)) + Number(process.env.cL10));
    //     if (Number(recipe_l.L10) > 0) {
    //         console.log(section, ' -> L10 M: ', process.env.mL10);
    //         console.log(section, ' -> L10 C: ', process.env.cL10);
    //         console.log(section, ' -> L10 Weight: ', recipe_l.L10);
    //         console.log(section, ' -> Doing L10 Run Pulse', steps);
    //         l12.section = section;
    //         let res = await l910.combine_commands({ mod: "L10", command: "stepper_motor_run_volume_L10", speed: "9500", steps: `${steps}`, direction: "0", duration: "45000" });
    //         console.log(`Outer: ${JSON.stringify(res)}\n`);
    //         if (res === "Error") wsSend("error_logs", { message: "L10 Dispensing Error" });
    //         check_res(res);
    //     }
    // }

    // async function liquid11() {
    //     const recipe_l = task;
    //     const steps = parseInt((Number(process.env.mL11) * Number(recipe_l.L11)) + Number(process.env.cL11));
    //     if (Number(recipe_l.L11) > 0) {
    //         console.log(section, ' -> L11 M: ', process.env.mL11);
    //         console.log(section, ' -> L11 C: ', process.env.cL11);
    //         console.log(section, ' -> L11 Weight: ', recipe_l.L11);
    //         console.log(section, ' -> Doing L11 Run Pulse', steps);
    //         l12.section = section;
    //         let res = await l1112.combine_commands({ mod: "L11", command: "stepper_motor_run_volume_L11", speed: "9500", steps: `${steps}`, direction: "0", duration: "45000" });
    //         console.log(`Outer: ${JSON.stringify(res)}\n`);
    //         if (res === "Error") wsSend("error_logs", { message: "L11 Dispensing Error" });
    //         check_res(res);
    //     }
    // }

    // async function liquid12() {
    //     const recipe_l = task;
    //     const steps = parseInt((Number(process.env.mL12) * Number(recipe_l.L12)) + Number(process.env.cL12));
    //     if (Number(recipe_l.L12) > 0) {
    //         console.log(section, ' -> L12 M: ', process.env.mL12);
    //         console.log(section, ' -> L12 C: ', process.env.cL12);
    //         console.log(section, ' -> L12 Weight: ', recipe_l.L12);
    //         console.log(section, ' -> Doing L12 Run Pulse', steps);
    //         l12.section = section;
    //         let res = await l1112.combine_commands({ mod: "L12", command: "stepper_motor_run_volume_L12", speed: "9500", steps: `${steps}`, direction: "0", duration: "45000" });
    //         console.log(`Outer: ${JSON.stringify(res)}\n`);
    //         if (res === "Error") wsSend("error_logs", { message: "L12 Dispensing Error" });
    //         check_res(res);
    //     }
    // }

    await Promise.all([liquid1(), liquid2(), liquid3(), liquid4()/*, liquid5(), liquid6(), liquid7(), liquid8(), liquid9(), liquid10(), liquid11(), liquid12()*/]);
}

async function blending(task, section, blender) {
    const blending_pattern = task.BlendingPattern.toLowerCase();
    console.log(`Blending Patter: ${blending_pattern}`);
    blender.section = section;
    let seal = process.env.seal;
    let max = process.env.max;
    let min = seal - 5;
    let up = seal - 25;
    let start = Date.now();
    if (blending_pattern === "medium blending") {
        let res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(500);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${max}`, delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(5000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${min}`, delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(3000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`High Blending Pattern Time taken: ${end - start} ms`);
    } else if (blending_pattern === "high x 1 blending") {
        let res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${max}`, delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(5000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${min}`, delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        for (let i = 0; i < 3; i++) {
            res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        await blender.sleep(3000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`Medium Blending Pattern Time taken: ${end - start} ms`);
    } else if (blending_pattern === "high x 2 blending") {
        let res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${max}`, delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(5000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${min}`, delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        for (let i = 0; i < 4; i++) {
            res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        await blender.sleep(3000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`Medium Blending Pattern Time taken: ${end - start} ms`);
    } else if (blending_pattern === "high x 3 blending") {
        let res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${max}`, delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(5000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${min}`, delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        for (let i = 0; i < 5; i++) {
            res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        await blender.sleep(3000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`Medium Blending Pattern Time taken: ${end - start} ms`);
    } else if (blending_pattern === "low x 1 blending") {
        let res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_run_timed", time_ms: "1000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(500);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`Low Blending Pattern Time taken: ${end - start} ms`);
    } else if (blending_pattern === "low x 2 blending") {
        let res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(500);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${max}`, delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(5000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${min}`, delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(3000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`Low Blending Pattern Time taken: ${end - start} ms`);
    } else {
        let res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${max}`, delay: "500", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(5000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto_with_steps", speed: "150", given_position: `${min}`, delay: "0", steps: "10" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(2000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${seal}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_start" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
        await blender.sleep(500);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${max}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(3000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${min}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "blender_stop" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_goto", speed: "150", given_position: `${up}` });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        res = await blender.combine_commands({ mod: "BL", command: "get_enc_val" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await blender.sleep(1000);

        res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        let end = Date.now();
        console.log(`High Blending Pattern Time taken: ${end - start} ms`);
    }
}

async function old_blender_clean(section, cleaning, blender) {
    cleaning.section = section;
    blender.section = section;

    let res = await cleaning.combine_commands({ mod: "CL", command: "drain_close" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_clean" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await cleaning.combine_commands({ mod: "CL", command: "pump_run_timed", "time_ms": "5000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "blender_run_timed", "time_ms": "7000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await blender.sleep(2000);

    const bg_do = async () => {
        let res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const cm_do = async () => {
        let res = await cleaning.combine_commands({ mod: "CL", command: "drain_open" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    await Promise.all([bg_do(), cm_do()]);
}

async function new_blender_clean(section, cleaning, blender) {
    blender.section = section;
    cleaning.section = section;

    let res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "set_mode", mode: "1" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_clean" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    const r1 = async () => {
        await cleaning.sleep(2000);
        let res = await cleaning.combine_commands({ mod: "CL", command: "drain_close" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        await cleaning.sleep(7000);

        res = await cleaning.combine_commands({ mod: "CL", command: "drain_open" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const r2 = async () => {
        await blender.sleep(5000);
        let res = await blender.combine_commands({ mod: "BL", command: "blender_run_timed", "time_ms": "10000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const r3 = async () => {
        if (section === "Section1") {
            let promise = cleaning.waitForMessage("{B1,PC,", 14000);
            let res = await cleaning.combine_commands({ mod: "CL", command: "pump_run_timed", "time_ms": "12000" });
            let value = await promise;
            if (value.indexOf("{B1,PC,") === 0) {
                await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${value} ${"\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
            }
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }
        else if (section === "Section2") {
            let promise = cleaning.waitForMessage("{B2,PC,", 14000);
            let res = await cleaning.combine_commands({ mod: "CL", command: "pump_run_timed", "time_ms": "12000" });
            let value = await promise;
            if (value.indexOf("{B2,PC,") === 0) {
                await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${value} ${"\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
            }
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }
    }

    await Promise.all([r1(), r2(), r3()]);

    res = await blender.combine_commands({ mod: "BL", command: "bgantry_home" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);
}

async function all_tube_priming(temp_id) {
    refx.section = "All Tube Priming";
    refx.section = "All Tube Priming";
    liq.section = "All Tube Priming";
    try {
        let res = await refx.combine_commands({ command: "rh_1" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await liq.combine_commands({ command: "individual_run_time_1", dur: "12" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await refx.combine_commands({ command: "gtir_1", });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

    } catch (e) {
        console.log(e.message);
        await axios.put(`http://localhost:3000/activity_logger/${id}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${e.message}`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
        await axios.put(`http://localhost:3000/activity_logger/${id}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
        machineStatus.section1 = false;
    }

    try {
        let res = await refx.combine_commands({ command: "lh_2" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await liq.combine_commands({ command: "individual_run_time_4", dur: "12" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        res = await refx.combine_commands({ command: "gtil_2" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    } catch (e) {
        console.log(e.message);
        await axios.put(`http://localhost:3000/activity_logger/${id}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${e.message}`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
        await axios.put(`http://localhost:3000/activity_logger/${id}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
        machineStatus.section2 = false;
    }

    if (machineStatus.section1 === false && machineStatus.section2 === false) {
        console.log("Both sections failed");
        throw new Error("Both sections failed");
    }
}

async function all_tube_cleaning() {
    const liquid_process = async (liquid, liq) => {
        await sleep((Math.floor(Math.random() * 5) + 1) * 1000);
        liquid.section = "All Tube Cleaning";
        let res = await liquid.services({ mod: liq, command: `stepper_motor_run_timed_${liq}`, speed: "9500", direction: "0", duration: "25000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        for (let i = 1; i <= 30; i++) {
            res = await liquid.services({ mod: liq, command: `stepper_motor_run_timed_${liq}`, speed: "9500", direction: "0", duration: "2000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);

            res = await liquid.services({ mod: liq, command: `stepper_motor_run_timed_${liq}`, speed: "9500", direction: "1", duration: "1000" });
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }

        res = await liquid.services({ mod: liq, command: `stepper_motor_run_timed_${liq}`, speed: "9500", direction: "0", duration: "15000" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    await Promise.all([
        liquid_process(liq, "1"),
        liquid_process(liq, "4")
    ]);
}

async function recipe_section1() {
    await waitForValueChange(section1, true, 9000000000000);
    await waitForValueChange(liquidPlatform, false, 9000000000000);

    await refx.combine_commands({ command: "sc_1", col: "2" });

    refx.section = "Section1";
    liquidPlatform.flag = true;

    let res = await refx.combine_commands({ command: "rh_1" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"LiquidDispensing\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage1 = "Liquid Dispensing";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.Recipe });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1.Recipe }));


    res = await liq.combine_commands({ command: "enable_driver" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await liquids(machineOrders.section1, 'Section1');

    res = await liq.combine_commands({ command: "disable_driver" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await refx.combine_commands({ command: "jl_1", spd: "10000", acc: "10000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    liquidPlatform.flag = false;
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"BlendingProcess\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    wsSend("station1", {
        stage: "Blending", drinkName: machineOrders.section1.Recipe,
        "L1": machineOrders.section1.L1,
        "L4": machineOrders.section1.L4,
        "L6": machineOrders.section1.L6
    });
    console.log(`"station1", {
        stage: "Blending", drinkName: machineOrders.section1.Recipe,
        "Milk": machineOrders.section1.Milk,
        "Water": machineOrders.section1.Water,
        "Curd": machineOrders.section1.Curd,
        "Cool-M": machineOrders.section1.CoolM
    }`);

    await blending(machineOrders.section1, 'Section1', b1c1);

    await refx.combine_commands({ command: "sc_1", col: "3" });

    res = await refx.combine_commands({ command: "gtil_1" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"OrderCompleted\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage1 = "Order Completed";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.Recipe });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1.Recipe }));

    await new_blender_clean("Section1", b1c1, b1c1);

    res = await refx.combine_commands({ command: "dd_1" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    section1.flag = false;
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"Done\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?isSuccess=True`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage1 = "Clear";
    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.Recipe });
    console.log("station1", JSON.stringify({ stage: machineOrders.stage1, drinkName: machineOrders.section1.Recipe }));
    machineOrders.section1 = "";

    await refx.combine_commands({ command: "sc_1", col: "1" });
}

async function recipe_section2() {
    await waitForValueChange(section2, true, 9000000000000);
    await waitForValueChange(liquidPlatform, false, 9000000000000);

    await refx.combine_commands({ command: "sc_2", col: "2" });
    refx.section = "Section2";
    liquidPlatform.flag = true;

    let res = await refx.combine_commands({ command: "lh_2" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"LiquidDispensing\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage2 = "Liquid Dispensing";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.Recipe });
    console.log("station2", JSON.stringify({ stage: machineOrders.stage2, drinkName: machineOrders.section2.Recipe }));

    res = await liq.combine_commands({ command: "enable_driver" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await liquids(machineOrders.section2, 'Section2');

    res = await liq.combine_commands({ command: "disable_driver" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    res = await refx.combine_commands({ command: "jr_2", spd: "10000", acc: "10000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    liquidPlatform.flag = false;
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"BlendingProcess\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    wsSend("station2", {
        stage: "Blending", drinkName: machineOrders.section2.Recipe,
        "L1": machineOrders.section2.L1,
        "L4": machineOrders.section2.L4,
        "L6": machineOrders.section2.L6
    });
    console.log(`"station2", {
        stage: "Blending", drinkName: machineOrders.section2.Recipe,
        "Milk": machineOrders.section2.Milk,
        "Water": machineOrders.section2.Water,
        "Curd": machineOrders.section2.Curd,
        "Cool-M": machineOrders.section2.CoolM
    }`);

    await blending(machineOrders.section2, 'Section2', b2c2);

    await refx.combine_commands({ command: "sc_2", col: "3" });

    res = await refx.combine_commands({ command: "gtir_2", spd: "10000", acc: "10000" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"OrderCompleted\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage2 = "Order Completed";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.Recipe });
    console.log("station2", JSON.stringify({ stage: machineOrders.stage2, drinkName: machineOrders.section2.Recipe }));

    await new_blender_clean("Section2", b2c2, b2c2);

    res = await refx.combine_commands({ command: "dd_2" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);

    section2.flag = false;
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"Done\r\n"}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?isSuccess=True`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    machineOrders.stage2 = "Clear";
    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.Recipe });
    console.log(`"station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.Recipe }`);
    machineOrders.section2 = "";
    await refx.combine_commands({ command: "sc_2", col: "1" });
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
                spawn(`echo "Incoming Activity:- Blender Cleaning" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                let temp_id;
                await axios.post(`http://localhost:3000/activity_logger?activity_name=BlenderCleaning`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
                await reset(temp_id);
                const clean_blender1 = async () => {
                    if (machineStatus.section1 === true) {
                        try {
                            await old_blender_clean("Blender Cleaning1", b1c1, b1c1);
                            await new_blender_clean("Blender Cleaning1", b1c1, b1c1);
                        } catch (e) {
                            console.log(e.message);
                            await axios.put(`http://localhost:3000/activity_logger/${temp_id}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${e.message}`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
                            await axios.put(`http://localhost:3000/activity_logger/${temp_id}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                            machineStatus.section1 = false;
                        }
                    }
                }

                const clean_blender2 = async () => {
                    if (machineStatus.section2 === true) {
                        try {
                            await old_blender_clean("Blender Cleaning2", b2c2, b2c2);
                            await new_blender_clean("Blender Cleaning2", b2c2, b2c2);
                        } catch (e) {
                            console.log(e.message);
                            await axios.put(`http://localhost:3000/activity_logger/${temp_id}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${e.message}`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
                            await axios.put(`http://localhost:3000/activity_logger/${temp_id}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                            machineStatus.section2 = false;
                        }
                    }
                }

                await Promise.all([clean_blender1(), clean_blender2()]);
                await axios.put(`http://localhost:3000/activity_logger/${temp_id}?done=True`).then(res => console.log(res.data)).catch(err => console.log(err.message));
            } else if (machineTask.task === "Homing" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "Homing Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "Homing Process is Active.\nPlease Wait for the process to complete." }`);
                spawn(`echo "Incoming Activity:- Manual Homing" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                let temp_id;
                await axios.post(`http://localhost:3000/activity_logger?activity_name=ManualHoming`).then(res => { console.log(res.data); temp_id = res.data.id }).catch(err => console.log(err.message));
                try {
                    await reset(temp_id);
                } catch (e) {
                    console.log(e.message);
                    await axios.put(`http://localhost:3000/activity_logger/${temp_id}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${e.message}`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
                    await axios.put(`http://localhost:3000/activity_logger/${temp_id}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                }
                await axios.put(`http://localhost:3000/activity_logger/${temp_id}?done=True`).then(res => console.log(res.data)).catch(err => console.log(err.message));
            } else if (machineTask.task === "All Tube Priming" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "All Tube Priming Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "All Tube Priming Process is Active.\nPlease Wait for the process to complete." }`);
                spawn(`echo "Incoming Activity:- All Tube Priming" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                let temp_id;
                await axios.post(`http://localhost:3000/activity_logger?activity_name=AllTubePriming`).then(res => { console.log(res.data); temp_id = res.data.id }).catch(err => console.log(err.message));
                try {
                    await all_tube_priming(temp_id);
                } catch (e) {
                    console.log(e.message);
                    await axios.put(`http://localhost:3000/activity_logger/${temp_id}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${e.message}`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
                    await axios.put(`http://localhost:3000/activity_logger/${temp_id}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                    machineStatus.section1 = false;
                    machineStatus.section2 = false;
                }
                await axios.put(`http://localhost:3000/activity_logger/${temp_id}?done=True`).then(res => console.log(res.data)).catch(err => console.log(err.message));
            } else if (machineTask.task === "All Tube Cleaning" &&
                machineOrders.section1 === "" &&
                machineOrders.section2 === "") {
                wsSend("error_logs", { message: "All Tube Cleaning Process is Active.\nPlease Wait for the process to complete." });
                console.log(`"error_logs", { message: "All Tube Cleaning Process is Active.\nPlease Wait for the process to complete." }`);
                spawn(`echo "Incoming Activity:- All Tube Cleaning" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                let temp_id;
                await axios.post(`http://localhost:3000/activity_logger?activity_name=AllTubeCleaning`).then(res => { console.log(res.data); temp_id = res.data.id }).catch(err => console.log(err.message));
                try {
                    await all_tube_cleaning(temp_id);
                } catch (e) {
                    console.log(e.message);
                    await axios.put(`http://localhost:3000/activity_logger/${temp_id}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${e.message}`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
                    await axios.put(`http://localhost:3000/activity_logger/${temp_id}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                    machineStatus.section1 = false;
                    machineStatus.section2 = false;
                }
                await axios.put(`http://localhost:3000/activity_logger/${temp_id}?done=True`).then(res => console.log(res.data)).catch(err => console.log(err.message));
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
                    refx.section = "Section1";
                    choose.section1 = false;
                    let promise = refx.waitForMessage("{REF1,RPIR,", 8000);
                    let res = await refx.combine_commands({ command: "giss_1" });
                    let response = await promise;
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                    check_res(res);

                    if (response === "{REF1,RPIR,0}") {
                        let res = await refx.combine_commands({ command: "lh_1" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands({ command: "gtil_1" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    machineOrders.section1 = machineTask.task;
                    section1.flag = true;
                    machineOrders.stage1 = "Order Accepted";
                    wsSend("station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1.Recipe });
                    console.log(`"station1", { stage: machineOrders.stage1, drinkName: machineOrders.section1 }`);
                    spawn(`echo "Incoming Order S1:- ${JSON.stringify(machineOrders.section1)}" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                    await axios.post(`http://localhost:3000/recipe_logger?recipe_name=${machineOrders.section1.recipe}&blending_pattern=${machineOrders.section1.BlendingPattern}&l1=${machineOrders.section1.L1}&l2=${machineOrders.section1.L2}&l3=${machineOrders.section1.L3}&l4=${machineOrders.section1.L4}&l5=${machineOrders.section1.L5}&l6=${machineOrders.section1.L6}&section=Section1&stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"OrderAccepted\r\n"}`).then(res => { console.log(res.data); machineOrders.section1.id1 = res.data.id; }).catch(err => console.log(err.message));

                } else if (machineStatus.section2 === true && machineOrders.section2 === "" && choose.section2 === true) {
                    choose.section2 = false;
                    refx.section = "Section2";
                    let promise = refx.waitForMessage("{REF2,RPIR,", 8000);
                    let res = await refx.combine_commands({ command: "giss_2" });
                    let response = await promise;
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                    check_res(res);

                    if (response === "{REF2,RPIR,0}") {
                        let res = await refx.combine_commands({ command: "rh_2" })
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands({ command: "gtir_2" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    machineOrders.section2 = machineTask.task;
                    section2.flag = true;
                    machineOrders.stage2 = "Order Accepted";
                    wsSend("station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2.Recipe });
                    console.log(`"station2", { stage: machineOrders.stage2, drinkName: machineOrders.section2 }`);
                    spawn(`echo "Incoming Order S2:- ${JSON.stringify(machineOrders.section2)}" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
                    await axios.post(`http://localhost:3000/recipe_logger?recipe_name=${machineOrders.section2.recipe}&blending_pattern=${machineOrders.section2.BlendingPattern}&l1=${machineOrders.section2.L1}&l2=${machineOrders.section2.L2}&l3=${machineOrders.section2.L3}&l4=${machineOrders.section2.L4}&l5=${machineOrders.section2.L5}&l6=${machineOrders.section2.L6}&section=Section2&stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${"OrderAccepted\r\n"}`).then(res => { console.log(res.data); machineOrders.section2.id2 = res.data.id; }).catch(err => console.log(err.message));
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

(async () => {

    while (true) {
        if (refx.isConnected === true &&
            b1c1.isConnected === true &&
            b2c2.isConnected === true &&
            liq.isConnected === true) {
            console.log('****************************All Modules Connected****************************');
            await refx.sleep(5000);
            refx.port.flush();
            refx.port.drain();
            b1c1.port.flush();
            b1c1.port.drain();
            b2c2.port.flush();
            b2c2.port.drain();
            liq.port.flush();
            liq.port.drain();
            break;
        }
        await refx.sleep(1000);
    }

    try {
        machineTask.flag = true;
        let temp_id;
        await axios.post(`http://localhost:3000/activity_logger?activity_name=AutoHoming`).then(res => { console.log(res.data); temp_id = res.data.id; }).catch(err => console.log(err.message));
        spawn(`echo "Incoming Activity:- Auto Homing" | ts '%d-%m-%Y %H:%M:%.S' >> /data/dash-logs/blinkit_orders.txt`, { shell: true });
        await reset(temp_id);
        await axios.put(`http://localhost:3000/activity_logger/${temp_id}?done=True`).then(res => console.log(res.data)).catch(err => console.log(err.message));
    } catch (e) {
        console.log(e.message);
    }

    machineTask.flag = false;

    const run_recipe_section1 = async () => {
        while (true) {
            try {
                await recipe_section1();
            } catch (e) {
                const reset1_small = async () => {
                    b1c1.section = "Section1 Homing";
                    refx.section = "Section1 Homing";
                    b1c1.section = "Section1 Homing";

                    const run1 = async () => {
                        let res = await liq.combine_commands({ command: "disable_driver" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await b1c1.combine_commands({ mod: "BL", command: "blender_stop" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await b1c1.combine_commands({ mod: "BL", command: "bgantry_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands({ command: "lh_1" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands({ command: "gtil_1" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    const run2 = async () => {
                        let res = await b1c1.combine_commands({ mod: "CL", command: "drain_open" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    await Promise.all([run1(), run2()]);
                }

                try {
                    await reset1_small();
                } catch (e) {
                    console.log(e.message);
                    let res = await refx.combine_commands({ command: "dd_1" });
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                }
                await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${`${e.message}\r\n`}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section1.id1}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                console.log(e.message);
                machineStatus.section1 = false;
                machineOrders.section1 = "";
                liquidPlatform.flag = false;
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
                    b2c2.section = "Section2 Homing";
                    refx.section = "Section2 Homing";
                    b2c2.section = "Section2 Homing";

                    const run1 = async () => {
                        let res = await liq.combine_commands({ command: "disable_driver" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await b2c2.combine_commands({ mod: "BL", command: "blender_stop" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await b2c2.combine_commands({ mod: "BL", command: "bgantry_home" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands({ command: "rh_2" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);

                        res = await refx.combine_commands({ command: "gtir_2" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    const run2 = async () => {
                        let res = await b2c2.combine_commands({ mod: "CL", command: "drain_open" });
                        console.log(`Outer: ${JSON.stringify(res)}\n`);
                        check_res(res);
                    }

                    await Promise.all([run1(), run2()]);
                }

                try {
                    await reset2_small();
                } catch (e) {
                    console.log(e.message);
                    let res = await refx.combine_commands({ command: "dd_2" });
                    console.log(`Outer: ${JSON.stringify(res)}\n`);
                }
                await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?stage=${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} ${`${e.message}\r\n`}`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                await axios.put(`http://localhost:3000/recipe_logger/${machineOrders.section2.id2}?isSuccess=False`).then(res => console.log(res.data)).catch(err => console.log(err.message));
                console.log(e.message);
                machineStatus.section2 = false;
                liquidPlatform.flag = false;
                machineOrders.section2 = "";
                section2.flag = false;
            }
        }
    }

    await Promise.all([run_recipe_section1(), run_recipe_section2(), machine_process()]);
})();
