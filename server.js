require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const indexRoutes = require("./src/routes/indexRoutes");
const leadsRoutes = require("./src/routes/leadsRoutes");

const app = express();
app.use(express.json());

app.use("/assets", express.static(path.join(__dirname, "src/assets")));
app.use("/views", express.static(path.join(__dirname, "src/views")));

app.use("/", indexRoutes);
app.use("/api/leads", leadsRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
    app.listen(5050, () =>
      console.log("Server running on http://localhost:5050")
    );
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
