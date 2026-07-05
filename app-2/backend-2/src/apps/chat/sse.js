// Keeps the set of connected SSE clients and broadcasts events to all of them.
const clients = new Set();

export function addClient(res) {
    clients.add(res);
}

export function removeClient(res) {
    clients.delete(res);
}

// Push one event (any JSON-serializable value) to every connected client.
export function broadcast(data) {
    const frame = `data: ${JSON.stringify(data)}\n\n`;
    for (const client of clients) {
        client.write(frame);
    }
}
