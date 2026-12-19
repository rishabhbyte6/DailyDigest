
import express from "express";
import mongoose from "mongoose";
import ReadingHistory from "../models/ReadingHistory.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all reading history routes
router.use(authMiddleware);

// ========================================
// ADD OR UPDATE READING HISTORY
// POST /api/history
// ========================================
router.post("/", async (req, res) => {
    try {
        const {
            articleId,
            title,
            description,
            category,
            author,
            image,
            url,
            publishedAt
        } = req.body;

        if (!articleId || !title || !url) {
            return res.status(400).json({
                success: false,
                message: "Article ID, title and URL are required"
            });
        }

        const parsedUrl = new URL(url);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                success: false,
                message: "Invalid article URL"
            });
        }

        const history = await ReadingHistory.findOneAndUpdate(
            {
                userId: req.user._id,
                articleId: String(articleId)
            },
            {
                $set: {
                    title,
                    description: description || "",
                    category: category || "General",
                    author: author || "",
                    image: image || "",
                    url: parsedUrl.href,
                    publishedAt: publishedAt || "",
                    lastViewedAt: new Date()
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Reading history updated",
            history
        });

    } catch (error) {
        console.error("Add History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update reading history"
        });
    }
});

// ========================================
// GET USER READING HISTORY
// GET /api/history
// ========================================
router.get("/", async (req, res) => {
    try {
        const history = await ReadingHistory.find({
            userId: req.user._id
        }).sort({
            lastViewedAt: -1
        });

        return res.status(200).json({
            success: true,
            totalHistory: history.length,
            history
        });

    } catch (error) {
        console.error("Get History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch reading history"
        });
    }
});

// ========================================
// DELETE ONE HISTORY ENTRY
// DELETE /api/history/:id
// ========================================
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid history ID"
            });
        }

        const deletedHistory = await ReadingHistory.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!deletedHistory) {
            return res.status(404).json({
                success: false,
                message: "History entry not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "History entry removed"
        });

    } catch (error) {
        console.error("Delete History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete history entry"
        });
    }
});

// ========================================
// CLEAR ALL USER READING HISTORY
// DELETE /api/history
// ========================================
router.delete("/", async (req, res) => {
    try {
        const result = await ReadingHistory.deleteMany({
            userId: req.user._id
        });

        return res.status(200).json({
            success: true,
            message: "Reading history cleared",
            deletedCount: result.deletedCount
        });

    } catch (error) {
        console.error("Clear History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to clear reading history"
        });
    }
});

export default router;
