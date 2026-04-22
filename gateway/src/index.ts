import express from "express";
import http from "node:http";
import { WebSocketServer, WebSocket } from "ws";

const app = express();
app.use(express.json());

const REPLICAS = [
    "http://localhost:5001",
    "http://localhost:5002",
    "http://localhost:5003"
];

let currentLeader: string | null = null;

async function discoverLeader() {
    for (const url of REPLICAS) {
        try {
            const r = await fetch(url + "/status");
            const data = await r.json();

            if (data.state === "leader") {
                currentLeader = url;
                return url;
            }
        } catch {}
    }

    return null;
}

app.get("/health", (_req, res) => {
    res.json({
        ok: true,
        leader: currentLeader,
        replicas: REPLICAS.length
    });
});

app.get("/log", async (_req, res) => {
    const leader = currentLeader || await discoverLeader();

    if (!leader) {
        return res.json({ entries: [] });
    }

    try {
        const r = await fetch(leader + "/log");
        const data = await r.json();
        res.json(data);
    } catch {
        res.json({ entries: [] });
    }
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const clients = new Set<WebSocket>();

function broadcast(obj: any) {
    const msg = JSON.stringify(obj);

    for (const c of clients) {
        if (c.readyState === WebSocket.OPEN) {
            c.send(msg);
        }
    }
}

wss.on("connection", (ws) => {
    clients.add(ws);
    console.log("[gateway] Client connected:", clients.size);

    ws.on("close", () => {
        clients.delete(ws);
        console.log("[gateway] Client disconnected:", clients.size);
    });

    ws.on("message", async (raw) => {
        try {
            const msg = JSON.parse(raw.toString());

            if (msg.type === "stroke") {

                /* INSTANT LIVE SYNC */
                broadcast({
                    type: "stroke-live",
                    data: msg.data
                });

                /* ASYNC SAVE TO RAFT */
                const leader =
                    currentLeader || await discoverLeader();

                if (leader) {
                    fetch(leader + "/stroke", {
                        method: "POST",
                        headers: {
                            "content-type": "application/json"
                        },
                        body: JSON.stringify(msg.data)
                    }).catch(() => {});
                }
            }
        } catch {}
    });
});

server.listen(4000, () => {
    console.log("[gateway] listening on 4000");
});