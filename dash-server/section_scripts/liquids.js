"use strict";
const SerialPortHandler = require('../SerialStructure/serialCommunication');
const x_z_data = require(`../recepies_data/only_recipes_detail_blinkit-machine`);

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
function check_res(res, err_msg) {
    if (res.response_name !== "Command Completed") {
        console.log("Exiting");
        console.log(`${JSON.stringify(res)}`);
        throw new Error(err_msg);
    }
}

const l1 = new SerialPortHandler('L1', 115200, "Connecting"); // Replace with your port
const l2 = new SerialPortHandler('L2', 115200, "Connecting"); // Replace with your port
const l4 = new SerialPortHandler('L4', 115200, "Connecting"); // Replace with your port
const l6 = new SerialPortHandler('L6', 115200, "Connecting"); // Replace with your port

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

if (process.argv.length < 3) {
    console.log('Less Than Needed Input Provided. Exiting');
    process.exit(0);
} else if (process.argv.length > 3) {
    console.log('More Than Needed Input Provided. Exiting');
    process.exit(0);
}


(async() => {
    await sleep(5000);
    await liquids(process.argv[2], 'Liquids');
    process.exit(0);

})();

// process.on('SIGTERM', async() => {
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
//     await sleep(5000);
//     process.exit();
// });

// process.on('SIGINT', async() => {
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
//     await sleep(5000);
//     process.exit();
// });

// process.on('null', async() => {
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
//     await sleep(5000);
//     process.exit();
// });