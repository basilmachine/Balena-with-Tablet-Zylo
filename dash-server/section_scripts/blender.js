'use strict';
const axios = require('axios');
const SerialPortHandler = require('../SerialStructure/serialCommunication');
const sleep = async (ms) => new Promise(resolve => setTimeout(resolve, ms));

function check_res(res, err_msg) {
    if (res.result === "Error") {
        console.log("Exiting");
        console.log(`${JSON.stringify(res)}`);
        throw new Error(err_msg);
    }
}

let recipe;
let commands_list = [];

if (process.argv.length < 4) {
    console.log('Less Than Needed Input Provided. Exiting');
    process.exit(0);
} else if (process.argv.length > 4) {
    console.log('More Than Needed Input Provided. Exiting');
    process.exit(0);
}

let blender;

(async () => {


    if (process.argv[2] === "1") {
        blender = new SerialPortHandler('B1C1', 115200, "Blender1");
    } else if (process.argv[2] === "2") {
        blender = new SerialPortHandler('B2C2', 115200, "Blender2");
    } else {
        console.log("Input Invalid");
        process.exit(0);
    }

    await sleep(4000);

    let start = Date.now();

    for (let i = 0; i < 3; i++) {
        try {
            let { data } = await axios.get(`https://script.google.com/macros/s/AKfycbya4NWEQkC3i8ULKiTA6cX-Y1FQJp8e_uLGA_zQvod-sgRl1IXDjogyLjcdtUcgtaM6/exec?column=${process.argv[3]}`, { timeout: 20000 });
            if (Array.isArray(data.data)) {
                commands_list = data.data;
                console.log(commands_list);
                break;
            }
        }
        catch (err) {
            if (i === 3) {
                console.log('Failed to fetch recipe after 3 attempts. Exiting');
                process.exit(0);
            }
        }
    }

    for (let i of commands_list) {
        if (i === '') {
            break;
        }
        if (i.includes("sleep")) {
            let sleep_values = JSON.parse(i);
            await blender.sleep(Number(sleep_values.sleep));
        }
        else {
            console.log(JSON.parse(i));
            let res = await blender.combine_commands(JSON.parse(i));
            console.log(`Outer: ${JSON.stringify(res)}\n`);
            check_res(res);
        }
    }

    let end = Date.now();
    console.log(`High Blending Pattern Time taken: ${end - start} ms`);
    process.exit(0);
})();