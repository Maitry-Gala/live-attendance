import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";
import jwt from "jsonwebtoken";
import { getActiveSession , clearActiveSession } from "../state/attendance.state";
import { Class, Attendance } from "../config/db";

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

        socket.on("message", async (rawEvent) => {
            let parsedEvent;

            try{
                parsedEvent = JSON.parse(rawEvent.toString());
            } catch {
                socket.send(JSON.stringify({
                    event: "ERROR",
                    data: {
                        message: "Invalid JSON format"
                    }
                }));
                return;
            }

            if (!parsedEvent || typeof parsedEvent.event !== "string") {
                socket.send(JSON.stringify({
                    event: "ERROR",
                    data: {
                        message: "Invalid request schema"
                    }
                }));
                return;
            }

            const { event, data } = parsedEvent;

            if(event === "ATTENDANCE_MARKED") {
                const role = socket.user?.role

                if(role !== "teacher"){
                    socket.send(JSON.stringify({
                    event: "ERROR",
                    data: {
                        message: "Forbidden, teacher event only"
                    }
                    }));
                    return;
                }

                const session = getActiveSession();

                if(!session){
                    socket.send(JSON.stringify({
                    event: "ERROR",
                    data: {
                        message: "No active attendance session"
                    }
                    }));
                    return;
                }

                if(session.teacherId !== socket.user?.userId) {
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "Forbidden, not class teacher"
                        }
                    }));
                    return;
                }

                if (session.isFinalizing) {
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "Attendance finalization in progress"
                        }
                    }));
                    return;
                }

                if (
                    !data ||
                    typeof data.studentId !== "string" ||
                    (data.status !== "present" && data.status !== "absent")
                ) {
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "Invalid request schema"
                        }
                    }));
                    return;
                }

                const { studentId, status } = data
                if(!session.studentIds.includes(studentId)) {
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "Student not enrolled in class"
                        }
                    }));
                    return;
                }
                session.attendance[studentId] = status;
                console.log(session);

                wss.clients.forEach((client: AuthenticatedWebSocket) => {
                    if(client.readyState === WebSocket.OPEN && client.user) {
                        client.send(JSON.stringify({
                            event: "ATTENDANCE_MARKED",
                            data: {
                                studentId,
                                status
                            }
                        }))
                    }
                });

            } else if (event === "TODAY_SUMMARY") {
                const role = socket.user?.role;

                if(role !== "teacher"){
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data:{
                            message: "Forbidden, teacher event only",
                        }
                    }));
                    return;
                }

                const session = getActiveSession();

                if(!session){
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data:{
                            message: "No active attendance session"
                        }
                    }));
                    return;
                }

                if(session?.teacherId !== socket.user?.userId){
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "Forbidden, not class teacher"
                        }
                    }));
                    return;
                }

                const statuses = Object.values(session.attendance);

                const present = statuses.filter(p => p === "present").length;
                const absent = statuses.filter(p => p === "absent").length;
                const total = statuses.length;

                wss.clients.forEach((client: AuthenticatedWebSocket) => {
                    if(client.readyState == WebSocket.OPEN && client.user){
                        client.send(JSON.stringify({
                            event: "TODAY_SUMMARY",
                            data:{
                                "present": present,
                                "absent": absent,
                                "total": total
                            }
                        }));
                    }
                })

            } else if (event === "MY_ATTENDANCE") {
                const role = socket.user?.role;

                if(role !== "student"){
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "Forbidden, student event only"
                        }
                    }));
                    return;
                }

                const session = getActiveSession();

                if(!session){
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "No active attendance session"
                        }
                    }));
                    return;
                }

                const studentId = socket.user?.userId;

                if(!studentId){
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "Unauthorized or invalid token"
                        }
                    }));
                    return;
                }

                const isEnrolled = session.studentIds.includes(studentId);

                if(!isEnrolled){
                    socket.send(JSON.stringify({
                        event : "ERROR",
                        data: {
                            message: "Must be a student of the class"
                        }
                    }))
                    return;
                }

                const status = session.attendance[studentId];

                socket.send(JSON.stringify({
                    event: "MY_ATTENDANCE",
                    data:{
                        status : status ?? "not yet updated"
                    }
                }));

            } else if (event === "DONE") {
                const role = socket.user?.role;

                if(role !== "teacher"){
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "Forbidden, teacher event only"
                        }
                    }));
                    return;
                }

                const session = getActiveSession();

                if(!session){
                    socket.send(JSON.stringify({
                        "event": "ERROR",
                        "data": {
                            "message": "No active attendance session"
                        }
                    }));
                    return;
                }

                if(session.teacherId !== socket.user?.userId){
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "Forbidden, not class teacher"
                        }
                    }))
                    return;
                }

                if (session.isFinalizing) {
                    socket.send(JSON.stringify({
                        event: "ERROR",
                        data: {
                            message: "Attendance finalization in progress"
                        }
                    }));
                    return;
                }

                session.isFinalizing = true;

                try{
                    const existingClass = await Class.findById(session.classId);

                    if (!existingClass) {
                        socket.send(JSON.stringify({
                            event: "ERROR",
                            data: {
                                message: "Class not found"
                            }
                        }));
                        return;
                    }

                    const students = existingClass.studentIds;

                   const records = students.map(id => {
                    const studentId = id.toString();
                        return{
                            classId: session.classId,
                            studentId: studentId,
                            status: session.attendance[studentId] ?? "absent"
                        };
                   });


                   await Attendance.insertMany(records);

                   const present = records.filter(p => p.status == "present").length;
                   const absent = records.filter(p => p.status == "absent").length;
                   const total = records.length;

                   clearActiveSession();

                   wss.clients.forEach((client: AuthenticatedWebSocket) => {
                    if(client.readyState == WebSocket.OPEN && client.user){
                        client.send(JSON.stringify({
                            event: "DONE",
                            data: {
                                "message" : "Attendance persisted",
                                present,
                                absent,
                                total
                            }
                        }))
                    }
                   })

                } catch (e){
                    console.error("Attendance persistence failed:", e);

                    socket.send(JSON.stringify({
                            event: "ERROR",
                            data: {
                                message: "Failed to persist attendance"
                            }
                    }));
                }finally {
                    session.isFinalizing = false;
                }

            } else {
                socket.send(JSON.stringify({
                    event: "ERROR",
                    data: {
                        message: "Invalid event"
                    }
                }));
                return;
            }
            
        });

        socket.on("close", () => {
            console.log("Client disconnected:", socket.user);
        });
    });
};