const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dns = require("dns");
require("dotenv").config();

if (process.env.DNS_SERVERS) {
  dns.setServers(
    process.env.DNS_SERVERS.split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

const todoRoutes = require("./routers/todos");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/todo-backend";

const defaultAllowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  : defaultAllowedOrigins;

const isDev = process.env.NODE_ENV !== "production";

function isLikelyLocalDevOrigin(origin) {
  if (!origin || origin === "null") return true;
  try {
    const { hostname } = new URL(origin);
    if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]") {
      return true;
    }
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
    return /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(hostname);
  } catch {
    return false;
  }
}

app.use(cors());

// app.use(
//   cors({
//     origin(origin, callback) {
//       if (!origin || origin === "null") {
//         callback(null, true);
//         return;
//       }
//       if (allowedOrigins.includes(origin)) {
//         callback(null, true);
//         return;
//       }
//       if (isDev && isLikelyLocalDevOrigin(origin)) {
//         callback(null, true);
//         return;
//       }
//       callback(null, false);
//     },
//     credentials: true,
//   })
// );

app.use((req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, private"
  );
  res.setHeader("Pragma", "no-cache");
  next();
});

app.use(express.json());

app.use("/api/todos", todoRoutes);
app.use("/todos", todoRoutes);

app.get("/", (req, res) => {
  res.send("Todo backend server is running.");
});

app.use((req, res) => {
  res.status(404).json({
    message: "요청한 경로를 찾을 수 없습니다.",
    path: req.originalUrl,
    hint:
      "할 일 API: GET·POST /api/todos 또는 /todos , PATCH·DELETE /api/todos/:id (동일하게 /todos/:id)",
  });
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB 연결 성공");

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB 연결 실패:", error.message);
    process.exit(1);
  });
