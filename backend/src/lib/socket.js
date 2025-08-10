import { Server } from "socket.io";
import express from "express";
import http from "http";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "http://localhost:5173", credentials: true },
});
const usersocketmap = {};
export function getrecieversocketid(userid) {
  return usersocketmap[userid];
}

io.on("connection", (socket) => {
  console.log("connected", socket.id);
  const { userid } = socket.handshake.query;
  if (userid) usersocketmap[userid] = socket.id;

  io.emit("onlineusers", Object.keys(usersocketmap));
  socket.on("disconnect", () => {
    delete usersocketmap[userid];
    io.emit("onlineusers", Object.keys(usersocketmap));
    console.log("disconnected", socket.id);
  });
});

export default { app, io, server };
