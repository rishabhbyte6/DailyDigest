
import mongoose from "mongoose";

const readingHistorySchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        articleId: {
            type: String,
            required: true
        },
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            default: ""
        },
        category: {
            type: String,
            default: "General"
        },
        author: {
            type: String,
            default: ""
        },
        image: {
            type: String,
            default: ""
        },
        url: {
            type: String,
            required: true
        },
        publishedAt: {
            type: String,
            default: ""
        },
        lastViewedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// One history entry per user per article
readingHistorySchema.index(
    { userId: 1, articleId: 1 },
    { unique: true }
);

const ReadingHistory = mongoose.model(
    "ReadingHistory",
    readingHistorySchema
);

export default ReadingHistory;
