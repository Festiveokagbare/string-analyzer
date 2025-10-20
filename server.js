import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import stringRoutes from "./src/routes/stringRoutes.js";

dotenv.config();

const app = express();
app.use(express.json());

// Connect to MongoDB
connectDB();

// Root route (Cloud Run health check)
app.get("/", (req, res) => {
  res.send("String Analyzer API is running successfully");
});

//  Mount routes
app.use("/strings", stringRoutes);

//  404
app.use((req, res) => res.status(404).json({ error: "Not Found" }));

//  IMPORTANT: listen on 0.0.0.0 for Cloud Run
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => console.log(`🚀 Listening on port ${PORT}`));
