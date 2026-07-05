import { WebSocketServer } from "ws";
import { addMessage } from "./service.js";
import { wsMessageDto } from "./dto/ws-message.dto.js";

// All connected sockets. There is NO authentication on the connection in
// app-3 (app-4 adds it).
const clients = new Set();

function broadcast(entry) {
    const payload = JSON.stringify(entry);
    for (const ws of clients) {
        if (ws.readyState === ws.OPEN) {
            ws.send(payload);
        }
    }
}

export function attachWebSocket(server) {
    const wss = new WebSocketServer({ server, path: "/ws" });

    wss.on("connection", (ws) => {
        clients.add(ws);

        ws.on("message", (raw) => {
            let data;
            try {
                data = JSON.parse(raw.toString());
            } catch {
                return; // ignore malformed frames
            }

            // The client sends { username, message } (no auth on the socket).
            const parsed = wsMessageDto.safeParse(data);
            if (!parsed.success) return;

            const entry = addMessage(parsed.data.username, parsed.data.message);
            setTimeout(() => broadcast(entry), 2000); // deliver the stored message to every client
        });

        ws.on("close", () => clients.delete(ws));
    });
}
