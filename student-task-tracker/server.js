  const express = require("express");
  const dotenv = require("dotenv");
  const cors = require("cors");
  const connectDB = require("./config/db");

  dotenv.config();

  // Connect DB
  connectDB();

  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Test route
  app.get("/api", (req, res) => {
    res.json({ message: "API working fine" });
  });

  // Routes
  app.use("/api/auth", require("./routes/authRoutes"));
  app.use("/api/tasks", require("./routes/taskRoutes"));

  // Start server
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
