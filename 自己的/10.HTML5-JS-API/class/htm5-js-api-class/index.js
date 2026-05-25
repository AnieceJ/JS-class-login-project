import express from "express";
import serveIndex from "serve-index";
import { WebSocketServer } from "ws";
const web_port = process.env.WEB_PORT || 3051;
const app = express();

const wss = new WebSocketServer({ noServer: true });

wss.on("connection", (ws, req) => {
  console.log(req.url);
  console.log(req.headers.host);

  const ip = req.socket.remoteAddress;
  ws.send(`連線了, 你來自 ${ip}, 目前連線人數: ${wss.clients.size}`);

  ws.on("message", (message) => {
    ws.send(message.toString());
  });
});

app.use(express.urlencoded({ extended: true }));

app.get("/try-sse", (req, res) => {
  let id = 20;

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  const timer = setInterval(() => {
    res.write(`id: ${id++}\n`);
    res.write(`data: ${new Date().toLocaleString()}\n\n`);
  }, 2000);
  req.on("close", () => clearInterval(timer));
});

app.use(express.json());
app.use(express.static("public"));
app.use("/", serveIndex("public", { icons: true }));

const server = app.listen(web_port, () => {
  console.log(`伺服器啟動於通訊埠：http://localhost:${web_port}`);
});

server.on("upgrade", (req, socket, head) => {
  if (req.url.indexOf("/ws/echo") === 0) {
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit("connection", ws, req);
    });
  }
});
