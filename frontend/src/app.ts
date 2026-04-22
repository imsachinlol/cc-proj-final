interface StrokeEvent {
    id: string;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    color: string;
    width: number;
    timestamp: number;
}

const API = "http://localhost:4000";
const WS = "ws://localhost:4000";

const canvas =
document.getElementById("drawing-canvas") as HTMLCanvasElement;

const ctx = canvas.getContext("2d")!;

const colorPicker =
document.getElementById("color-picker") as HTMLInputElement;

const widthPicker =
document.getElementById("width-picker") as HTMLInputElement;

let ws: WebSocket;
let drawing = false;
let lastX = 0;
let lastY = 0;

function resize() {
    canvas.width = canvas.parentElement!.clientWidth;
    canvas.height = canvas.parentElement!.clientHeight;
}
window.addEventListener("resize", resize);
resize();

function draw(s: StrokeEvent) {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.lineTo(s.x1, s.y1);
    ctx.stroke();
}

function connect() {
    ws = new WebSocket(WS);

    ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);

        if (msg.type === "stroke-live") {
            draw(msg.data);
        }
    };

    ws.onclose = () => {
        setTimeout(connect, 1000);
    };
}

connect();

canvas.addEventListener("mousedown", (e) => {
    drawing = true;
    lastX = e.offsetX;
    lastY = e.offsetY;
});

canvas.addEventListener("mousemove", (e) => {
    if (!drawing) return;

    const x = e.offsetX;
    const y = e.offsetY;

    const s: StrokeEvent = {
        id: crypto.randomUUID(),
        x0: lastX,
        y0: lastY,
        x1: x,
        y1: y,
        color: colorPicker.value,
        width: parseInt(widthPicker.value),
        timestamp: Date.now()
    };

    draw(s);

    if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
            type: "stroke",
            data: s
        }));
    }

    lastX = x;
    lastY = y;
});

window.addEventListener("mouseup", () => {
    drawing = false;
});