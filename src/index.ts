import "dotenv/config";
import express from 'express';
import http from "http";
import { connectToMongoDB } from "./config/db";
import authRouter from "./routes/auth.routes";
import classRouter from "./routes/class.routes";
import studentRouter from "./routes/student.routes";

const PORT = Number(process.env.PORT) || 3000;

const app = express();
const server = http.createServer(app);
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

server.listen(PORT, async () => {
    await connectToMongoDB();
    console.log(`Server running on port ${PORT}`);
});