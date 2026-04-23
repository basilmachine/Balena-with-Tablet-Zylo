"use strict";
const waitForValueChange = require("../modules_connect/modules_connect");
const SerialPortHandler = require('../SerialStructure/serialCommunication');

let command_length = 5;

let command_list_ref1 = [
    { 'mod': 'REF1', sp: `1000`, command: "right_home_ref1" },
    { 'mod': 'REF1', sp: `1000`, command: "left_home_ref1" },
    { 'mod': 'REF1', sp: `10000`, command: "jog_right_ref1" },
    { 'mod': 'REF1', sp: `10000`, command: "jog_left_ref1" },
    { 'mod': 'REF1', sp: `10000`, command: "home_ref1" }
];

let command_list_ref2 = [
    { 'mod': 'REF2', sp: `1000`, command: "right_home_ref2" },
    { 'mod': 'REF2', sp: `1000`, command: "left_home_ref2" },
    { 'mod': 'REF2', sp: `10000`, command: "jog_right_ref2" },
    { 'mod': 'REF2', sp: `10000`, command: "jog_left_ref2" },
    { 'mod': 'REF2', sp: `10000`, command: "home_ref2" }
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

            await Promise.all([command1(), command2()]);
            i++;
            if (i === 5) {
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
                i = 0;
            }
        }
    }

    await Promise.all([function1()/*, function2()*/]);
})();