"use strict";
const waitForValueChange = require("../modules_connect/modules_connect");
const SerialPortHandler = require('../SerialStructure/serialCommunication');

let command_length = 4;
let command_list_ref1 = [
    { command: "ed_1" },
    { command: "sc_1", col: "1" },
    { command: "rh_1" },
    { command: "lh_1" },
    { command: "sc_1", col: "2" },
    { command: "jr_1", spd: "10000", acc: "10000" },
    { command: "jl_1", spd: "10000", acc: "10000" },
    { command: "sc_1", col: "3" },
    { command: "gtil_1" },
    { command: "dd_1" }
];

let command_list_ref2 = [
    { command: "ed_2" },
    { command: "sc_2", col: "1" },
    { command: "rh_2" },
    { command: "lh_2" },
    { command: "sc_2", col: "2" },
    { command: "jr_2", spd: "10000", acc: "10000" },
    { command: "jl_2", spd: "10000", acc: "10000" },
    { command: "sc_2", col: "3" },
    { command: "gtil_2" },
    { command: "dd_2" }
];

let command_list_ref3 = [
    { command: "sc_1", col: "1" },
    { command: "sc_1", col: "2" },
    { command: "sc_1", col: "3" }
];

let command_list_ref4 = [
    { command: "sc_1", col: "1" },
    { command: "sc_1", col: "2" },
    { command: "sc_1", col: "3" }
];


function check_res(res, err_msg) {
    if (res === "Error") {
        console.log("Exiting");
        console.log(`${JSON.stringify(res)}`);
        throw new Error(err_msg);
    }
}

const refx = new SerialPortHandler('REFX', 115200, 'Connecting'); // Replace with your port
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
    await sleep(5000);
    let res = await refx.combine_commands({ command: "sd_1", pos: "9200" });
    console.log(`Outer: ${JSON.stringify(res)}\n`);
    check_res(res);
    await sleep(5000);
    const function1 = async () => {
        let i = 0;
        while (true) {
            const command1 = async () => {
                let res = await refx.combine_commands(command_list_ref1[i]);
                console.log(`Outer: ${JSON.stringify(res)}\n`);
                check_res(res);
            }

            const command2 = async () => {
                let res = await refx.combine_commands(command_list_ref2[i]);
                console.log(`Outer: ${JSON.stringify(res)}\n`);
                check_res(res);
            }

            await Promise.all([command2(), command1()]);
            i++;
            if (i === 10) {
                await refx.sleep(20000);
                i = 0;
            }
        }
    }

    const function2 = async () => {
        let i = 0;
        while (true) {
            const command1 = async () => {
                let res = await refx.combine_commands(command_list_ref3[i]);
                console.log(`Outer: ${JSON.stringify(res)}\n`);
                check_res(res);
            }

            const command2 = async () => {
                let res = await refx.combine_commands(command_list_ref4[i]);
                console.log(`Outer: ${JSON.stringify(res)}\n`);
                check_res(res);
            }

            await Promise.all([command1(), command2()]);
            i++;
            if (i === 3) {
                await refx.sleep(20000);
                i = 0;
            }
        }
    }

    try {
        await Promise.all([function1()/*, function2()*/]);
    } catch (e) {

    }

})();