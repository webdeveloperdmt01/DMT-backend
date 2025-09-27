const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const Lead = require("./src/models/Lead");
const LeadRoutes = require("./src/routes/LeadRoutes");


const authRoutes = require("./src/routes/authRoutes");
const User = require("./src/models/User");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST"],
    credentials: true,
}));

app.use("/assets", express.static(path.join(__dirname, "src/assets")));
app.use("/views", express.static(path.join(__dirname, "src/views")));

app.use("/api/auth", authRoutes);
app.use("/api/leads", LeadRoutes);

function authMiddleware(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

app.get("/", (req, res) => res.sendFile(path.join(__dirname, "src/views/login.html")));
app.get("/dashboard", authMiddleware, (req, res) => res.sendFile(path.join(__dirname, "src/views/dashboard.html")));

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, role: user.role, message: "Login successful" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/superadmin/create-user", async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!["superadmin", "admin", "seo", "sales"].includes(role)) return res.status(400).json({ message: "Invalid role" });
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword, role });
    await newUser.save();
    res.json({ message: "User created successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Server error or user already exists" });
  }
});

app.post("/submit-form", async (req, res) => {
  console.log("Form data received:", req.body);

  try {
    const { name, email, company, phone, website, message } = req.body;

    const newLead = new Lead({
      name,
      email,
      company,
      phone,
      website,
      message,
    });

    await newLead.save();

    res.status(200).json({
      success: true,
      message: "Form submitted successfully!",
    });
  } catch (err) {
    console.error("Error saving lead:", err);
    res.status(500).json({
      success: false,
      message: "Failed to submit form",
    });
  }
});

app.get("/api/leads", async (req, res) => {
  try {
    const leads = await Lead.find().populate("assignedTo", "name email");
    res.json(leads);
  } catch (err) {
    res.status(500).json({ message: "Error fetching leads" });
  }
});

app.post("/api/leads", async (req, res) => {
  try {
    const { name, email, phone, status, assignedTo } = req.body;
    const newLead = new Lead({ name, email, phone, status, assignedTo });
    await newLead.save();
    res.json({ success: true, lead: newLead });
  } catch (err) {
    res.status(500).json({ message: "Error saving lead" });
  }
});

app.put("/api/leads/:id", async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, lead });
  } catch (err) {
    res.status(500).json({ message: "Error updating lead" });
  }
});

app.delete("/api/leads/:id", async (req, res) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: "Error deleting lead" });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find({}, "-password");
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching users" });
  }
});
app.delete("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    let deletedUser = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      deletedUser = await User.findByIdAndDelete(id);
    }

    if (!deletedUser) {
      deletedUser = await User.findOneAndDelete({ _id: id });
    }

    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ message: "Server error deleting user" });
  }
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(process.env.PORT || 5050, () =>
      console.log(`Server running on http://localhost:${process.env.PORT || 5050}`)
    );
  })
  .catch(err => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
