const express = require('express');
const WebSocket = require("ws");
const app = express();
const { waitForMessageWS, wss } = require("../websocket/web_socket_server");
const SerialPortHandler = require('../SerialStructure/serial_and_middlewareCommunication');

const wswriteData = (data) => {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(data);
        }
    });
}
const sleep = async (ms) => new Promise(resolve => setTimeout(resolve, ms));

const liq = new SerialPortHandler('LIQ', 115200, "MiddleWare", wswriteData); // Replace with your port
const refx = new SerialPortHandler('REFX', 115200, 'MiddleWare', wswriteData); // Replace with your port
const b1c1 = new SerialPortHandler('B1C1', 115200, "MiddleWare", wswriteData); // Replace with your port
const b2c2 = new SerialPortHandler('B2C2', 115200, "MiddleWare", wswriteData); // Replace with your port

app.get('/:module', async (req, res) => {
    const port = req.params.module;
    let response = '';
    switch (port) {
        case 'REFL':
            response = await refx.writeData(JSON.stringify({ mod: "REFL", ...req.query }));
            break;
        case 'REF1':
            response = await refx.writeData(JSON.stringify({ mod: "REF1", ...req.query }));
            break;
        case 'REF2':
            response = await refx.writeData(JSON.stringify({ mod: "REF2", ...req.query }));
            break;
        case 'REF3':
            response = await refx.writeData(JSON.stringify({ ...req.query }));
            break;
        case 'REF4':
            response = await refx.writeData(JSON.stringify({ ...req.query }));
            break;
        case 'LIQ':
            response = await liq.writeData(JSON.stringify({ ...req.query }));
            break;
        case 'BL1':
            response = await b1c1.writeData(JSON.stringify({ mod: "BL", ...req.query }));
            break;
        case 'BL2':
            response = await b2c2.writeData(JSON.stringify({ mod: "BL", ...req.query }));
            break;
        case 'BL3':
            response = await b1c1.writeData(JSON.stringify({ mod: "B1", ...req.query }));
            break;
        case 'BL4':
            response = await b2c2.writeData(JSON.stringify({ mod: "B2", ...req.query }));
            break;
        case 'C1':
            response = await b1c1.writeData(JSON.stringify({ mod: "CL", ...req.query }));
            break;
        case 'C2':
            response = await b2c2.writeData(JSON.stringify({ mod: "CL", ...req.query }));
            break;
        case 'CL3':
            response = await b1c1.writeData(JSON.stringify({ mod: "C1", ...req.query }));
            break;
        case 'CL4':
            response = await b2c2.writeData(JSON.stringify({ mod: "C2", ...req.query }));
            break;
        default:
            response = 'Invalid port';
            break;
    }
    res.sendStatus(200);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});