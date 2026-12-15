export type AttendanceStatus = "present" | "absent";

export interface AttendanceSession {
    classId: string;
    teacherId: string;
    studentIds: string[];
    startedAt: string;
    attendance: Record<string, AttendanceStatus>;
    isFinalizing: boolean;
}

let activeSession: AttendanceSession | null = null;

export const getActiveSession = () => {
    return activeSession;
}

export const setActiveSession = (session: AttendanceSession) => {
    activeSession = session;
}

export const clearActiveSession = () => {
    activeSession = null;
}