import express from "express";
import { createOrder, getAllOrder, getOrderById, updateOrder, deleteOrder } from "../controllers/order.controllers.js";
import { authenticate, authorize} from "../middlewares/authenticate.middleware.js";
const router = express.Router()
router.post("/", authenticate, createOrder)
router.get("/", authenticate, authorize("Admin"), getAllOrder)
router.get("/:id", authenticate, getOrderById)
router.put("/:id", authenticate, authorize("Admin"), updateOrder)
router.delete("/:id", authenticate, deleteOrder)

export default router;