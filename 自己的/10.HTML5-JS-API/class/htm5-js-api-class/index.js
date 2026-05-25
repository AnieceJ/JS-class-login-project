import express from "express";
import serveIndex from "serve-index";
import wssEcho from "./routes/wss-echo.js";
import wssChat from "./routes/wss-chat.js";
import wssDraw from "./routes/wss-draw.js";
const web_port = process.env.WEB_PORT || 3051;
const app = express();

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
    wssEcho.handleUpgrade(req, socket, head, (ws) => {
      wssEcho.emit("connection", ws, req);
    });
  } else if (req.url.indexOf("/ws/chat") === 0) {
    wssChat.handleUpgrade(req, socket, head, (ws) => {
      wssChat.emit("connection", ws, req);
    });
  } else if (req.url.indexOf("/ws/draw") === 0) {
    wssDraw.handleUpgrade(req, socket, head, (ws) => {
      wssDraw.emit("connection", ws, req);
    });
  }
});
