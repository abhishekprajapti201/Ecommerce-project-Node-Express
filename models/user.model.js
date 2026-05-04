import mongoose from "mongoose";
import {v4 as uuidv4} from "uuid";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    id: {
        type: String,
        default: () => `user-${uuidv4()}`
    },
    userName: {
        type: String,
        required: true,
    },
    userEmail: {
        type: String,
        default: ""
    },
    userPhone: {
        type: String,
        unique: true,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    address: {
        type: String,
        default: ""
    },
    role: {
        type: String,
        enum: ["Admin", "Customer"],
        default: "Customer"
    },
}, {timestamps: true});
userSchema.pre("save", async function(next) {
    if(!this.isModified("password"))
    {
        return next();
    }
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        console.log(error.message);
    }  
})
export default mongoose.model("User", userSchema);