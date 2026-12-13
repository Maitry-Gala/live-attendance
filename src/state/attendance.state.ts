export type AttendanceStatus = "present" | "absent";

export interface AttendanceSession {
    classId: string;
    startedAt: string;
    attendance: Record<string, AttendanceStatus>;
}

let activeSession: AttendanceSession | null = null;

export const getActiveSession = () => {
    return activeSession;
}

export const setActiveSession = (session: AttendanceSession) => {
    activeSession = session;
}

export const clearctiveSession = () => {
    activeSession = null;
}