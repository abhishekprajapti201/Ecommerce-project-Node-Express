import mongoose from "mongoose";
import {v4 as uuidv4} from "uuid";

const orderSchema = new mongoose.Schema({
    id: {
        type: String,
        default: () => `order-${uuidv4()}`
    },
    orderedBy: {
        type: String,
        required: true,
    },
    orderQuantity: {
        type: String,
        required: true
    },
    productId: [{
        type: Array,
        required: true
    }],
    amountInPaisa: {
        type: String,
        required: true
    },
    currency: {
        type: String,
        default: "INR"
    },
    gatewayOrderId: { 
        type: String, 
        default: "" 
    },
    paymentId: { 
        type: String, 
        default: "" 
    },
    paymentMethod: { 
        type: String, 
        default: "" 
    },
    orderStatus: {
        type: String,
        enum: ["Order Placed", "In warehouse", "Dispatched", "Delivered"],
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded"],
        default: "pending"
    },

}, {timestamps: true});

export default mongoose.model("Order", orderSchema);