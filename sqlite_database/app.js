const axios = require('axios');
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DATA_DIR = path.resolve('/data/dash-logs');
const DB_PATH1 = path.join(DATA_DIR, 'database_recipe.sqlite');
const DB_PATH2 = path.join(DATA_DIR, 'database_activity.sqlite');

// ensure data directory exists
const fs = require('fs');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

// open (or create) the database
const db1 = new sqlite3.Database(DB_PATH1, err => {
    if (err) return console.error('DB open error:', err);
    console.log('Connected to SQLite at', DB_PATH1);
});

const db2 = new sqlite3.Database(DB_PATH2, err => {
    if (err) return console.error('DB open error:', err);
    console.log('Connected to SQLite at', DB_PATH2);
});

// initialize schema
db1.serialize(() => {
    db1.run(`
    CREATE TABLE IF NOT EXISTS recipe_log (
        id                  INTEGER PRIMARY KEY AUTOINCREMENT,
        event_date          DATE    NOT NULL,
        event_time          TIME    NOT NULL,
        recipe_name         TEXT    NOT NULL,
        section             TEXT    NOT NULL,
        blending_pattern    TEXT    NOT NULL,
        L1                  TEXT    NOT NULL,
        L2                  TEXT    NOT NULL,
        L3                  TEXT    NOT NULL,
        L4                  TEXT    NOT NULL,
        L5                  TEXT    NOT NULL,
        L6                  TEXT    NOT NULL,
        stage               TEXT    NOT NULL DEFAULT '',
        isSuccess           TEXT    NOT NULL DEFAULT ''
    )
  `);
});

// initialize schema
db2.serialize(() => {
    db2.run(`
    CREATE TABLE IF NOT EXISTS activity_log (
        id                  INTEGER PRIMARY KEY AUTOINCREMENT,
        event_date          DATE    NOT NULL,
        event_time          TIME    NOT NULL,
        activity_name       TEXT    NOT NULL,
        stage               TEXT    NOT NULL DEFAULT '',
        isSuccess           TEXT    NOT NULL DEFAULT '',
        done                TEXT    NOT NULL DEFAULT ''
    )
  `);
});

const app = express();
app.use(express.json());

app.get('/recipes', (req, res) => {
    db1.all(`SELECT * FROM recipe_log ORDER BY id`, [], (err, rows) => {
        if (err) {
            console.log(err.message);
        } else {
            res.status(200).send(rows);
        }
    });
})

app.put('/recipe_logger/:id', (req, res) => {
    console.log("Query", req.query);
    const string = `UPDATE recipe_log SET ${Object.keys(req.query).map(i => `"${i}" = "${i}" || ?`).join(', ')} WHERE id = ?`;
    console.log("String", string);
    const values = [...Object.keys(req.query).map(i => req.query[i]), Number(req.params.id)];
    console.log("Values", values);
    db1.run(string, values, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.changes });
    });
});

// create a new user
app.post('/recipe_logger', (req, res) => {
    console.log(req.query);
    const event_date = new Date().toLocaleDateString();
    const event_time = new Date().toLocaleTimeString();
    const recipe_name = req.query.recipe_name;
    const section = req.query.section;
    const blending_pattern = req.query.blending_pattern;
    const L1 = req.query.l1;
    const L2 = req.query.l2;
    const L3 = req.query.l3;
    const L4 = req.query.l4;
    const L5 = req.query.l5;
    const L6 = req.query.l6;
    const stage = req.query.stage;
    db1.run(`INSERT INTO recipe_log (event_date, event_time, recipe_name, section, blending_pattern, L1, L2, L3, L4, L5, L6, stage) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [event_date, event_time, recipe_name, section, blending_pattern, L1, L2, L3, L4, L5, L6, stage], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, event_date, event_time, recipe_name, section, blending_pattern, L1, L2, L3, L4, L5, L6, stage });
    });
});

app.post('/activity_logger', (req, res) => {
    console.log(req.query);
    const event_date = new Date().toLocaleDateString();
    const event_time = new Date().toLocaleTimeString();
    const activity_name = req.query.activity_name;
    db2.run(`INSERT INTO activity_log (event_date, event_time, activity_name) VALUES (?, ?, ?)`, [event_date, event_time, activity_name], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, event_date, event_time, activity_name });
    });
});

app.put('/activity_logger/:id', (req, res) => {
    console.log("Query", req.query);
    const string = `UPDATE activity_log SET ${Object.keys(req.query).map(i => `"${i}" = "${i}" || ?`).join(', ')} WHERE id = ?`;
    console.log("String", string);
    const values = [...Object.keys(req.query).map(i => req.query[i]), Number(req.params.id)];
    console.log("Values", values);
    db2.run(string, values, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.changes });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const db_delete = (db, db_name, id) => {
    return new Promise((resolve, reject) => {
        db.run(`DELETE FROM ${db_name} WHERE id = ?`, [id], function (err) {
            if (err) {
                console.log("Deletion -> ", err.message);
                return reject(new Error(err.message));
            }
            else if (this.changes === 0) {
                console.log("Deletion -> ID Not Found");
                return reject(new Error("ID Not Found"));
            }
            else {
                resolve(this.changes);
            }
        });
    })
}

const recipe_google_sheet_logger = async () => {
    console.log('1a');
    db1.all(`SELECT * FROM recipe_log ORDER BY id`, [], async (err, rows) => {
        console.log('1b');
        try {
            console.log('1c');
            if (err) {
                console.log('1d');
                console.log(err.message);
            } else if (rows.length) {
                console.log('1e');
                const recipes = rows.filter(r => r.isSuccess.toLowerCase() === "true" || r.isSuccess.toLowerCase() === "false");
                console.log("Recipes", recipes);
                while (recipes.length > 0) {
                    console.log(recipes[0]);
                    try {
                        console.log("Address: ", process.env.BALENA_SUPERVISOR_ADDRESS);
                        console.log("Api Key: ", process.env.BALENA_SUPERVISOR_API_KEY);
                        const response = await axios.get(`${process.env.BALENA_SUPERVISOR_ADDRESS}/v2/device/name?apikey=${process.env.BALENA_SUPERVISOR_API_KEY}`);
                        let url = `https://script.google.com/macros/s/AKfycbxyonjORQEOXsCpxut878gvR2liIErpDpEb-QQLdtpszSGSHr9OdF7xsk2b7N1_XTCG/exec?`;
                        let res = await axios.get(`${url}isOrder=true&sheetName=${response.data.deviceName}&date=${recipes[0].event_date}&time=${recipes[0].event_time}&recipe_name=${recipes[0].recipe_name}&section=${recipes[0].section}&blending_pattern=${recipes[0].blending_pattern}&l1=${recipes[0].L1}&l2=${recipes[0].L2}&l3=${recipes[0].L3}&l4=${recipes[0].L4}&l5=${recipes[0].L5}&l6=${recipes[0].L6}&stage=${recipes[0].stage}&isSuccess=${recipes[0].isSuccess}`, { timeout: 60000 });
                        console.log(res.data);
                        if (res.data.indexOf("recipe_logged_success") !== -1) {
                            await db_delete(db1, 'recipe_log', recipes[0].id);
                            await sleep(5000);
                            recipes.shift();
                            await sleep(5000);
                        }
                    }
                    catch (e) {
                        console.log("Err: ", e.message);
                    }
                    await sleep(5000);
                }
            }
        } catch (e) {
            console.log(e.message);
        }
        setTimeout(recipe_google_sheet_logger, 10000);
    });
}

const activity_google_sheet_logger = async () => {
    console.log('2a');
    db2.all(`SELECT * FROM activity_log ORDER BY id`, [], async (err, rows) => {
        console.log('2b');
        try {
            console.log('2c');
            if (err) {
                console.log('2d');
                console.log(err.message);
            } else if (rows.length) {
                console.log('2e');
                const activity = rows.filter(r => r.done.toLowerCase() === "true");
                console.log("Activity: ", activity);
                while (activity.length > 0) {
                    console.log(activity[0]);
                    await sleep(1000);
                    try {
                        console.log("Address: ", process.env.BALENA_SUPERVISOR_ADDRESS);
                        console.log("Api Key: ", process.env.BALENA_SUPERVISOR_API_KEY);
                        const response = await axios.get(`${process.env.BALENA_SUPERVISOR_ADDRESS}/v2/device/name?apikey=${process.env.BALENA_SUPERVISOR_API_KEY}`);
                        let url = `https://script.google.com/macros/s/AKfycbxyonjORQEOXsCpxut878gvR2liIErpDpEb-QQLdtpszSGSHr9OdF7xsk2b7N1_XTCG/exec?`;
                        let res = await axios.get(`${url}isOrder=false&sheetName=${response.data.deviceName}&date=${activity[0].event_date}&time=${activity[0].event_time}&activity_name=${activity[0].activity_name}&isSuccess=${activity[0].isSuccess}&stage=${activity[0].stage}&done=${activity[0].done}`, { timeout: 60000 });
                        console.log(res.data);
                        if (res.data.indexOf("activity_logged_success") !== -1) {
                            let res = await db_delete(db2, 'activity_log', activity[0].id);
                            await sleep(5000);
                            activity.shift();
                            await sleep(5000);
                        }
                    }
                    catch (e) {
                        console.log("Err: ", e.message);
                    }
                }
            }
        } catch (e) {
            console.log(e.message);
        }
        setTimeout(activity_google_sheet_logger, 10000);
    });
}

(async () => {
    await sleep(5000);
    db1.all(`SELECT * FROM recipe_log ORDER BY id`, [], async (err, rows) => {
        try {
            if (err) {
                console.log(err.message);
            } else if (rows.length) {
                let date_time = new Date().toLocaleDateString() + new Date().toLocaleTimeString();
                const recipes = rows.filter(r => r.isSuccess.toLowerCase() !== "true" && r.isSuccess.toLowerCase() !== "false");
                console.log("Recipes", recipes);
                while (recipes.length > 0) {
                    console.log(recipes[0]);
                    try {
                        console.log("Address: ", process.env.BALENA_SUPERVISOR_ADDRESS);
                        console.log("Api Key: ", process.env.BALENA_SUPERVISOR_API_KEY);
                        const response = await axios.get(`${process.env.BALENA_SUPERVISOR_ADDRESS}/v2/device/name?apikey=${process.env.BALENA_SUPERVISOR_API_KEY}`);
                        let url = `https://script.google.com/macros/s/AKfycbxyonjORQEOXsCpxut878gvR2liIErpDpEb-QQLdtpszSGSHr9OdF7xsk2b7N1_XTCG/exec?`;
                        let res = await axios.get(`${url}isOrder=true&sheetName=${response.data.deviceName}&date=${recipes[0].event_date}&time=${recipes[0].event_time}&recipe_name=${recipes[0].recipe_name}&section=${recipes[0].section}&blending_pattern=${recipes[0].blending_pattern}&l1=${recipes[0].L1}&l2=${recipes[0].L2}&l3=${recipes[0].L3}&l4=${recipes[0].L4}&l5=${recipes[0].L5}&l6=${recipes[0].L6}&stage=${recipes[0].stage + date_time + " Light Off"}&isSuccess=${recipes[0].isSuccess || 'False'}`, { timeout: 60000 });
                        console.log(res.data);
                        if (res.data.indexOf("recipe_logged_success") !== -1) {
                            await db_delete(db1, 'recipe_log', recipes[0].id);
                            await sleep(5000);
                            recipes.shift();
                            await sleep(5000);
                        }
                    }
                    catch (e) {
                        console.log("Err: ", e.message);
                    }
                    await sleep(5000);
                }
            }
        } catch (e) {
            console.log(e.message);
        }
    });

    db2.all(`SELECT * FROM activity_log ORDER BY id`, [], async (err, rows) => {
        try {
            if (err) {
                console.log(err.message);
            } else if (rows.length) {
                let date_time = new Date().toLocaleDateString() + new Date().toLocaleTimeString();
                const activity = rows
                console.log("Activity", activity);
                while (activity.length > 0) {
                    console.log(activity[0]);
                    try {
                        console.log("Address: ", process.env.BALENA_SUPERVISOR_ADDRESS);
                        console.log("Api Key: ", process.env.BALENA_SUPERVISOR_API_KEY);
                        const response = await axios.get(`${process.env.BALENA_SUPERVISOR_ADDRESS}/v2/device/name?apikey=${process.env.BALENA_SUPERVISOR_API_KEY}`);
                        let url = `https://script.google.com/macros/s/AKfycbxyonjORQEOXsCpxut878gvR2liIErpDpEb-QQLdtpszSGSHr9OdF7xsk2b7N1_XTCG/exec?`;
                        let res = await axios.get(`${url}isOrder=false&sheetName=${response.data.deviceName}&date=${activity[0].event_date}&time=${activity[0].event_time}&activity_name=${activity[0].activity_name}&isSuccess=${activity[0].isSuccess}&stage=${activity[0].stage}&done=${activity[0].done}`, { timeout: 60000 });
                        console.log(res.data);
                        if (res.data.indexOf("activity_logged_success") !== -1) {
                            let res = await db_delete(db2, 'activity_log', activity[0].id);
                            await sleep(5000);
                            activity.shift();
                            await sleep(5000);
                        }
                    }
                    catch (e) {
                        console.log("Err: ", e.message);
                    }
                    await sleep(5000);
                }
            }
        } catch (e) {
            console.log(e.message);
        }
        setTimeout(recipe_google_sheet_logger, 10000);
        setTimeout(activity_google_sheet_logger, 10000);
    });
})();
