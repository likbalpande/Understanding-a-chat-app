import { fileURLToPath } from "node:url";
import path from "node:path";
import os from "os";
import http from "node:http";
import dotenv from "dotenv";

// Load the shared .env at the repo root (three levels up from this file).
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import express from "express";
import cors from "cors";
import { startAutoClear } from "./database/index.js";
import { requireAuth } from "./middlewares/auth.middleware.js";
import authRoutes from "./apps/auth/routes.js";
import chatRoutes from "./apps/chat/routes.js";
import { getUsers } from "./apps/chat/controllers.js";
import { attachWebSocket } from "./apps/chat/ws.js";

const app = express();
const PORT = process.env.PORT || 7005; // app-5 backend

// Allow any origin (so LAN devices can connect). We reflect the request's
// Origin instead of sending "*", because "*" is rejected on credentialed
// requests. This way it works both with and without credentials.
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/", authRoutes); // POST /get-in, GET /me
app.use("/messages", chatRoutes); // GET /messages (history only)
app.get("/users", requireAuth, getUsers); // active-users list (initial render)

// Live messages + presence travel over an AUTHENTICATED WebSocket (?token=).
const server = http.createServer(app);
attachWebSocket(server);

// Wipe the in-memory database every hour after the server starts.
startAutoClear();

server.listen(PORT, () => {
    const interfaces = os.networkInterfaces();
    let wifiIp = "localhost";

    // Loop through interfaces to find the local IPv4 address
    for (const name in interfaces) {
        for (const iface of interfaces[name]) {
            // Filter for IPv4 and ignore internal/loopback addresses (like 127.0.0.1)
            if (iface.family === "IPv4" && !iface.internal) {
                wifiIp = iface.address;
            }
        }
    }

    console.log(`app-5 backend running on http://localhost:${PORT}`);
    console.log(`WebSocket endpoint at ws://localhost:${PORT}/ws (auth via ?token=)`);
    console.log(`Accessible on Wi-Fi at http://${wifiIp}:${PORT}`);
});
