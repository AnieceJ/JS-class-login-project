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
  const user = { name: "", ip: req.socket.remoteAddress };

  ws.on("message", (message) => {
    const msg = message.toString().trim();
    if (msg) {
      if (!user.name) {
        // 第一次給訊息, 變成名稱
        user.name = msg;
        // 廣播, 告訴所有人誰進到聊天室
        broadcast(
          `${user.name}(${user.ip}) 進入聊天室, 人數: ${wss.clients.size}`,
        );
      } else {
        // 訊息要告訴所有人 (廣播)
        broadcast(`${user.name}(${user.ip}): ${msg}`);
      }
    }
  });
  ws.on("close", () => {
    broadcast(`${user.name}(${user.ip}) 離開聊天室, 人數: ${wss.clients.size}`);
  });
});

export default wss;
