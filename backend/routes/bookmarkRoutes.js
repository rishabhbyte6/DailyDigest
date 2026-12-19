
import express from "express";
import mongoose from "mongoose";
import Bookmark from "../models/Bookmark.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All bookmark routes require login.
router.use(authMiddleware);

// ========================================
// SAVE BOOKMARK
// POST /api/bookmarks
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

        if (
            !articleId ||
            !title ||
            !url
        ) {
            return res.status(400).json({
                success: false,
                message: "Article ID, title and URL are required"
            });
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(url);
        } catch {
            return res.status(400).json({
                success: false,
                message: "Invalid article URL"
            });
        }

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                success: false,
                message: "Only HTTP and HTTPS article URLs are allowed"
            });
        }

        const bookmark = await Bookmark.create({
            userId: req.user._id,
            articleId,
            title,
            description,
            category,
            author,
            image,
            url: parsedUrl.toString(),
            publishedAt
        });

        return res.status(201).json({
            success: true,
            message: "Article bookmarked successfully",
            bookmark
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Article is already bookmarked"
            });
        }

        console.error("Bookmark Save Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to save bookmark"
        });
    }
});

// ========================================
// GET USER BOOKMARKS
// GET /api/bookmarks
// ========================================

router.get("/", async (req, res) => {
    try {
        const bookmarks = await Bookmark.find({
            userId: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalBookmarks: bookmarks.length,
            bookmarks
        });

    } catch (error) {
        console.error("Bookmark Fetch Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch bookmarks"
        });
    }
});

// ========================================
// DELETE BOOKMARK
// DELETE /api/bookmarks/:id
// ========================================

router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid bookmark ID"
            });
        }

        const bookmark = await Bookmark.findOneAndDelete({
            _id: id,
            userId: req.user._id
        });

        if (!bookmark) {
            return res.status(404).json({
                success: false,
                message: "Bookmark not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Bookmark removed successfully"
        });

    } catch (error) {
        console.error("Bookmark Delete Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to remove bookmark"
        });
    }
});

export default router;
