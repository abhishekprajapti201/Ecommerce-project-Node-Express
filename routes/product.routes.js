import express from "express"
import {createProduct, getAllProduct, getAllProductById, updateProduct, deleteProduct} from "../controllers/product.controllers.js";
import { authenticate, authorize } from "../middlewares/authenticate.middleware.js";
const router = express.Router()

router.post("/", authenticate, authorize("Admin"), createProduct);
router.get("/", authenticate, getAllProduct);
router.put("/:id", authenticate, authorize("Admin"), updateProduct);
router.get("/:id", authenticate, getAllProductById);
router.delete("/:id", authenticate, authorize("Admin"), deleteProduct);

export default router;