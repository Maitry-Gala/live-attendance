import "dotenv/config";
import express from 'express';
import http from "http";
const PORT = Number(process.env.PORT) || 3000;

const app = express();
const server = http.createServer(app);
app.use(express.json());

app.get("/health",(req, res) => {
    res.json({
        "success" : true,
        "data" : {"health": true}
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});