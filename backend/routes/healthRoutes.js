
import express from "express";

const router = express.Router();

// Health Check API
router.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "DailyDigest API is running"
    });
});

export default router;
