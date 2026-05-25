import WebSocket, { WebSocketServer } from "ws";

const wss = new WebSocketServer({ noServer: true });

// 廣播訊息
const broadcast = (msg) => {
  wss.clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      // 連線狀態是有效的, 才發訊息
      ws.send(msg);
    }
  });
};

wss.on("connection", (ws, req) => {
  ws.on("message", (message) => {
    const msg = message.toString().trim();
    if (msg) {
      broadcast(msg);
    }
  });
});

export default wss;
