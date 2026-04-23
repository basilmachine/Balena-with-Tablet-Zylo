'use strict';
const SerialPortHandler = require('../SerialStructure/serialCommunication');

function check_res(res, err_msg) {
    if (res.response_name !== "Command Completed") {
        console.log("Exiting");
        console.log(`${JSON.stringify(res)}`);
        throw new Error(err_msg);
    }
}

let recipe;

if (process.argv.length < 6) {
    console.log('Less Than Needed Input Provided. Exiting');
    process.exit(0);
} else if (process.argv.length > 6) {
    console.log('More Than Needed Input Provided. Exiting');
    process.exit(0);
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
let blender, cleaning;

(async () => {
    if (process.argv[2] === "1") {
        blender = new SerialPortHandler('B1', 115200, "Blender1");
        cleaning = new SerialPortHandler('C1', 115200, "Cleaning1");
    } else if (process.argv[2] === "2") {
        blender = new SerialPortHandler('B2', 115200, "Blender2");
        cleaning = new SerialPortHandler('C2', 115200, "Cleaning2");
    } else {
        console.log("Input Invalid");
        process.exit(0);
    }

    await sleep(4000);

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
        console.log(`*******************${process.argv[3]}*******************`);
        await cleaning.sleep(parseInt(process.argv[3]));
        let res = await cleaning.services({ command: "drain_close" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);

        console.log(`*******************${process.argv[4]}*******************`);
        await cleaning.sleep(parseInt(process.argv[4]));

        res = await cleaning.services({ command: "drain_open" });
        console.log(`Outer: ${JSON.stringify(res)}\n`);
        check_res(res);
    }

    const r2 = async () => {
        console.log(`*******************${process.argv[5]}*******************`);
        await blender.sleep(parseInt(process.argv[5]));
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

    process.exit(0);
})();

// process.on('SIGTERM', async() => {
//     if (blender.port && blender.isConnected) {
//         blender.port.close();
//     }
//     if (cleaning.port && cleaning.isConnected) {
//         cleaning.port.close();
//     }
//     await sleep(5000);
//     process.exit();
// });

// process.on('SIGINT', async() => {
//     if (blender.port && blender.isConnected) {
//         blender.port.close();
//     }
//     if (cleaning.port && cleaning.isConnected) {
//         cleaning.port.close();
//     }
//     await sleep(5000);
//     process.exit();
// });

// process.on('null', async() => {
//     if (blender.port && blender.isConnected) {
//         blender.port.close();
//     }
//     if (cleaning.port && cleaning.isConnected) {
//         cleaning.port.close();
//     }
//     await sleep(5000);
//     process.exit();
// });