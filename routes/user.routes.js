import express from "express";
import {registerUser, loginUser, getAllUser, getAllUserById, updateUser, deleteUser} from "../controllers/user.controllers.js";
import { authenticate, authorize } from "../middlewares/authenticate.middleware.js";
const router = express.Router()

router.post("/register",  registerUser)
router.post("/login", loginUser)
router.get("/", authenticate, authorize("Admin"), getAllUser)
router.get("/:id", authenticate, getAllUserById)
router.put("/:id",authenticate, updateUser)
router.delete("/:id", authenticate, deleteUser)

export default router