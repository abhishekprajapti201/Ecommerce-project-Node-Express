import mongoose from "mongoose";
import {v4 as uuidv4} from "uuid";

const productSchema = new mongoose.Schema({
    id: {
        type: String,
        default: () => `product-${uuidv4()}`
    },
    productName: {
        type: String,
        required: true,
    },
    productPrice: {
        type: Number,
        required: true
    },
    productDetails: {
        type: String,
        required: true
    },
    productRating: {
        type: String,
        default: ""
    },
}, {timestamps: true});

export default mongoose.model("Product", productSchema);