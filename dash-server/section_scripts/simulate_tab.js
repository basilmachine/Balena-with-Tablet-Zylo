'use strict';

const axios = require("axios");
const waitForMessageFactory = require("../websocket/web_socket_testing");

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let connected_devicesObj = {
    "Tablet": 0
};

const { waitForMessage: waitForMessage_tablet, connectWebSocket: reconnect_tablet } = waitForMessageFactory(`ws://localhost:3003/ws`, "Tablet", connected_devicesObj);

let count = 1;

async function send_recipe(section, recipe_name) {
    for (let i = 1; i <= 3; i++) {
        try {
            await axios.get(`http://localhost:3001/recipe_to_local_${section}?recipe=${recipe_name}&L1=10&L4=10&L6=0&BlendingPattern=high x 1 blending`, { timeout: 10000 });
            return true;
        } catch (e) {
            console.log(e.message);
            if (i === 3) return false;
        }
    }
}

async function section1() {
    while (true) {
        console.log(`********************************Count: ${count}********************************`);
        let promise = waitForMessage_tablet(`{"event":"station1","data":{"stage":"Clear","drinkName":"Choco Protein"}}`, 1000 * 60 * 4);
        await send_recipe("s1", "Choco Protein");
        await promise;
        count++;

        console.log(`********************************Count: ${count}********************************`);
        promise = waitForMessage_tablet(`{"event":"station2","data":{"stage":"Clear","drinkName":"Choco Protein"}}`, 1000 * 60 * 4);
        await send_recipe("s2", "Choco Protein");
        await promise;
        count++;
    }
}

async function homing() {
    let promise = waitForMessage_tablet(`{"event":"error_logs","data":{"message":"Homing Completed.`, 1000 * 60 * 10);
    for (let i = 1; i <= 3; i++) {
        try {
            await axios.get('http://localhost:3001/homing', { timeout: 10000 });
            break;
        } catch (e) {
            console.log(e.message);
            if (i === 3) break;
        }

    }
    await promise;
}

(async () => {
    await sleep(10000);
    await homing();
    await sleep(10000);
    await Promise.all([section1()]);
})();