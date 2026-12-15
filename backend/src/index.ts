import "dotenv/config";
import express from 'express';
import http from "http";
import { connectToMongoDB } from "./config/db";
import authRouter from "./routes/auth.routes";
import classRouter from "./routes/class.routes";
import studentRouter from "./routes/student.routes";
import attendanceRouter from "./routes/attendance.routes";
import { initializeWebSocket } from "./websocket/server";

const PORT = Number(process.env.PORT) || 3000;

const app = express();
const server = http.createServer(app);
initializeWebSocket(server);

app.use(express.json());

//health check
app.get("/health",(req, res) => {
    res.json({
        "success" : true,
        "data" : {"health": true}
    });
});

//routes
app.use("/auth",authRouter);
app.use("/class",classRouter);
app.use("/students", studentRouter);
app.use("/", attendanceRouter);

app.use((req, res) => {
    return res.status(404).json({
        success: false,
        error: "Route not found"
    });
});

server.listen(PORT, async () => {
    await connectToMongoDB();
    console.log(`Server running on port ${PORT}`);
});