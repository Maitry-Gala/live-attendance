import mongoose from "mongoose";
import { Schema } from "mongoose";
const Dburl = process.env.MONGO_URI;

const UserSchema = new Schema({
    name: {
        type: String,
        trim: true,
        required: true
    },
    email: {
        type: String,
        trim: true,
        unique: true,
        required:true,
        lowercase: true
    },
    password:{
        type: String,
        required: true,
    },
    role:{
        type: String,
        enum: ["teacher","student"],
        required: true
    }
});

const ClassSchema = new Schema({
    className:{
        type: String,
        required: true,
    },
    teacherId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    studentIds: [{
        type: Schema.Types.ObjectId,
        ref:  "User"
    }]
});

const AttendanceSchema = new Schema({
    classId:{
        type: Schema.Types.ObjectId,
        ref: "Class",
        required: true
    },
    studentId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status:{
        type: String,
        enum: ["present","absent"],
        required: true
    }
});

AttendanceSchema.index(
    { classId: 1, studentId: 1, },
    { unique: true }
);

export async function connectToMongoDB() {
    if(!Dburl){
            throw new Error("Mongo_URI is missing");
    }
    try{
        await mongoose.connect(Dburl);
        console.log("MongoDB connected successfully");
    } catch (e) {
        console.log("MongoDB connection failed", e);
        throw e;
    }
}

export const User = mongoose.model("User", UserSchema);
export const Class = mongoose.model("Class", ClassSchema);
export const Attendance = mongoose.model("Attendance", AttendanceSchema);
