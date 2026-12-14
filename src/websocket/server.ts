import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";
import jwt from "jsonwebtoken";

interface AuthPayload {
    userId: string;
    role: "teacher" | "student";
}

interface AuthenticatedWebSocket extends WebSocket {
    user?: AuthPayload;
}

export const initializeWebSocket = (server: Server) => {
    const wss = new WebSocketServer({
        server,
        path: "/ws"
    });

    wss.on("connection", (socket: AuthenticatedWebSocket, req) => {
        socket.on("error", console.error);

        const url = new URL(req.url || "", "http://localhost");
        const token = url.searchParams.get("token");

        if (!token) {
            socket.send(JSON.stringify({
                event: "ERROR",
                data: {
                    message: "Unauthorized or invalid token"
                }
            }));

            socket.close();
            return;
        }

        try {
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET!
            ) as AuthPayload;

            if (
                typeof decoded.userId !== "string" ||
                (decoded.role !== "teacher" && decoded.role !== "student")
            ) {
                throw new Error("Invalid JWT payload");
            }

            socket.user = {
                userId: decoded.userId,
                role: decoded.role
            };

        } catch (error) {
            socket.send(JSON.stringify({
                event: "ERROR",
                data: {
                    message: "Unauthorized or invalid token"
                }
            }));

            socket.close();
            return;
        }

        console.log("Authenticated client connected:", socket.user);

        socket.on("message", (data) => {
            console.log("Message received:", data.toString());
        });

        socket.on("close", () => {
            console.log("Client disconnected");
        });
    });
};