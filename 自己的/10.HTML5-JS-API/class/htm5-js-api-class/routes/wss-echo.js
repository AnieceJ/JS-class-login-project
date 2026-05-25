import { WebSocketServer } from "ws";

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

export default wss;