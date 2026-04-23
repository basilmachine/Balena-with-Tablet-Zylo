`use strict`;

const { promisify } = require(`util`);
const waitForValueChange = promisify((current_value, valueToWatch, timeout, callback) => {
    const start = Date.now();

    const checkValue = () => {
        if (valueToWatch !== current_value.flag) {
            if ((Date.now() - start) < timeout) {
                setImmediate(checkValue);
            } else {
                callback(new Error(`Timeout wait for all modules to get connected.`));
            }
        } else {
            callback();
        }
    };

    checkValue();
});

module.exports = waitForValueChange;