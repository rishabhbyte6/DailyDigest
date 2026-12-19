
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import healthRoutes from "./routes/healthRoutes.js";
import newsRoutes from "./routes/newsRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import bookmarkRoutes from "./routes/bookmarkRoutes.js";
import cookieParser from "cookie-parser";
import readingHistoryRoutes from "./routes/readingHistoryRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// API Routes
app.use("/api", healthRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/history", readingHistoryRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to DailyDigest API!");
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    const server = app.listen(PORT, () => {
        console.log(`DailyDigest server running on port ${PORT}`);
    });

    server.on("error", (error) => {
        if (error.code === "EADDRINUSE") {
            console.error(
                `Port ${PORT} is already in use. Close the other server instance.`
            );
        } else {
            console.error("Server Error:", error);
        }

        process.exit(1);
    });
};

startServer();
