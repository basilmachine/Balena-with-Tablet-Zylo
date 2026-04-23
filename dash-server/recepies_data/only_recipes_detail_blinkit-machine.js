'use strict';
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const recipes_data = {
    "pump_run_timed1": 7000,
    "pump_run_timed2": 7000,
    "Berry Banana Smoothie": {
        water: 0,
        koolm: 0,
        milk: 130,
        curd: 85,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: 0 },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*130+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: Math.ceil(Number(process.env.mCURD)*85+Number(process.env.cCURD)) },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 4000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Peach Iced Tea": {
        water: 250,
        koolm: 0,
        milk: 0,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mWATER)*250+Number(process.env.cWATER)) },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: 0 },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Pineapple Cooler": { //cb
        water: 177,
        koolm: 0,
        milk: 0,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mWATER)*177+Number(process.env.cWATER)) },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: 0 },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Classic Cold Coffee": {  //cb
        water: 0,
        koolm: 0,
        milk: 270,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: 0 },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*270+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Strawberry Shake": {  //cb
        water: 0,
        koolm: 0,
        milk: 170,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: 0 },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*170+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Berrylicious Smoothie": {  //cb
        water: 0,
        koolm: 0,
        milk: 80,
        curd: 120,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: 0 },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*80+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: Math.ceil(Number(process.env.mCURD)*120+Number(process.env.cCURD)) },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Guiltfree Avocado Smoothie": {  //cb
        water: 80,
        koolm: 0,
        milk: 90,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mWATER)*80+Number(process.env.cWATER)) },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILJ)*90+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Berry Ice Tea": {  //cb
        water: 200,
        koolm: 0,
        milk: 0,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mWATER)*200+Number(process.env.cWATER)) },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: 0 },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Choco Brownie Shake": {  //cb
        water: 0,
        koolm: 0,
        milk: 250,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: 0 },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*250+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Choco Protein": {
        water: 80,
        koolm: 0,
        milk: 140,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mWATER)*80+Number(process.env.cWATER)) },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*140+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "All Protein": {
        water: 80,
        koolm: 0,
        milk: 140,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mWATER)*80+Number(process.env.cWATER)) },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*140+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Cocoa Oat Meal": {
        water: 80,
        koolm: 0,
        milk: 140,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mWATER)*80+Number(process.env.cWATER)) },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*140+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Peanut Butter Oats": {
        water: 80,
        koolm: 0,
        milk: 140,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mWATER)*80+Number(process.env.cWATER)) },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*140+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Caffe Mocha": {
        water: 0,
        koolm: 0,
        milk: 270,
        curd: 0,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: 0 },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*270+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Priming": {  //cb
        water: 84,
        koolm: 59,
        milk: 87,
        curd: 30,       
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mWATER)*84+Number(process.env.cWATER)) },
            { ip: 94, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mCOOLM)*59+Number(process.env.cCOOLM)) },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mMILK)*87+Number(process.env.cMILK)) },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: Math.ceil(Number(process.env.mCURD)*30+Number(process.env.cCURD)) },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },

    "Glass Clean": {  //cb
        curd: 0,
        milk: 0,
        koolm: 0,
        water: 400,
        liquids: [
            { ip: 95, speed: 8500, direction: 0, weight: Math.ceil(Number(process.env.mWATER)*400+Number(process.env.cWATER)) },
            { ip: 94, speed: 8500, direction: 0, weight: 0 },
            { ip: 93, speed: 8500, direction: 0, weight: 0 },
            { ip: 92, speed: 8500, direction: 0, weight: 0 },
            { ip: 91, speed: 8500, direction: 0, weight: 0 },
            { ip: 90, speed: 7500, direction: 0, weight: 0 },
        ],
        b_goto: [
            { speed: 150, position: 85, sleep: 0 },
            { speed: 150, position: 140, sleep: 5000 },
            { speed: 150, position: 80, sleep: 0 },
        ],
        loop: 2,
        b_goto_steps: [
            { speed: 150, delay: 500, steps: 10, position: 140, sleep: 5000 },
            { speed: 150, delay: 0, steps: 10, position: 80, sleep: 2000 },
        ],
    },
};


module.exports = recipes_data;
