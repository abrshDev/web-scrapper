import express from "express";
import dotenv from "dotenv";
import cookieparser from "cookie-parser";
import cors from "cors";
import socket from "./lib/socket.js";
const { app, server } = socket;

import messageroutes from "./routes/message.route.js";
import authroutes from "./routes/auth.route.js";

import { connectdb } from "./db/connectdb.js";

dotenv.config();

app.use(express.json({ limit: "5mb" }));
app.use(cookieparser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

const PORT = process.env.PORT || 1900;

app.use("/api/auth", authroutes);
app.use("/api/message", messageroutes);

server.listen(PORT, () => {
  console.log("Server is running on port: ", PORT);
  connectdb();
});
