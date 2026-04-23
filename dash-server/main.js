'use strict';

const SerialPortHandler = require('./SerialStructure/serialCommunication');

(async () => {
    const l1 = new SerialPortHandler('USB0', 115200, 'L2');
    await l1.sleep(5000);
    console.log('Done');

    let res = await l1.services({ command: "stepper_motor_run_timed", speed: "6000", duration: "10000", direction: "0"  });
    console.log(`Outer: ${res}\n`);
    await l1.sleep(5000);

    // let res = await b1.services({ command: "blender_stop" });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_home" });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_goto", speed: 150, given_position: 80 });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_goto", speed: 150, given_position: 120 });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "blender_start" });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_goto_with_steps", speed: 150, given_position: 140, delay: 100, steps: 5 });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_goto_with_steps", speed: 150, given_position: 80, delay: 100, steps: 5 });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_goto", speed: 150, given_position: 80 });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_goto", speed: 150, given_position: 120 });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_goto", speed: 150, given_position: 80 });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_goto", speed: 150, given_position: 120 });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "blender_stop" });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_home" });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "set_mode", "mode": 1 });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_clean" });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "blender_run_timed", "time_ms": 5000 });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // res = await b1.services({ command: "bgantry_home" });
    // console.log(`Outer: ${res}\n`);
    // await b1.sleep(5000);

    // let res = await refx1.services({ command: "left_home" });
    // console.log(`Outer: ${res}\n`);
    // await refx1.sleep(5000);

    // res = await refx1.services({ command: "right_home" });
    // console.log(`Outer: ${res}\n`);
    // await refx1.sleep(5000);

    // res = await refx1.services({ command: "jog_left", speed: 10000, acceleration: 10000 });
    // console.log(`Outer: ${res}\n`);
    // await refx1.sleep(5000);

    // res = await refx1.services({ command: "jog_right", speed: 10000, acceleration: 10000 });
    // console.log(`Outer: ${res}\n`);
    // await refx1.sleep(5000);

    // res = await refx1.services({ command: "get_platform_ir_state" });
    // console.log(`Outer: ${res}\n`);
    // await refx1.sleep(5000);

    // res = await refx1.services({ command: "get_glass_ir_state" });
    // console.log(`Outer: ${res}\n`);
    // await refx1.sleep(5000);

    // res = await refx1.services({ command: "enable_driver" });
    // console.log(`Outer: ${res}\n`);
    // await refx1.sleep(5000);

    // res = await refx1.services({ command: "disable_driver" });
    // console.log(`Outer: ${res}\n`);
    // await refx1.sleep(5000);

    // res = await refx1.services({ command: "get_every_data" });
    // console.log(`Outer: ${res}\n`);
    // await refx1.sleep(5000);

    // res = await refx1.services({ command: "emergency_stop" });
    // console.log(`Outer: ${res}\n`);
    // await refx1.sleep(5000);

})();