
import mongoose from "mongoose";

const bookmarkSchema = new mongoose.Schema(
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
            default: "DailyDigest"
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
        }
    },
    {
        timestamps: true
    }
);

// Prevent the same user from bookmarking an article twice.
bookmarkSchema.index(
    { userId: 1, articleId: 1 },
    { unique: true }
);

const Bookmark = mongoose.model("Bookmark", bookmarkSchema);

export default Bookmark;
