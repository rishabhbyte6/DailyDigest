
import express from "express";
import {
    googleLogin,
    checkAuth,
    logout
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Google Login
router.post("/google", googleLogin);

// Check logged-in user
router.get("/me", authMiddleware, checkAuth);

// Logout
router.post("/logout", logout);

export default router;
