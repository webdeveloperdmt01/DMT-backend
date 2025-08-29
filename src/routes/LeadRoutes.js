const express = require("express");
const router = express.Router();
const Lead = require("../models/Lead");

router.get("/", async (req, res) => {
  try {
    const leads = await Lead.find().populate("assignedTo", "name email");
    res.json(leads);
  } catch (err) {
    res.status(500).json({ message: "Error fetching leads" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, email, phone, status, assignedTo, company, website, message } = req.body;
    const newLead = new Lead({ name, email, phone, status, assignedTo, company, website, message });
    await newLead.save();
    res.json({ success: true, lead: newLead });
  } catch (err) {
    res.status(500).json({ message: "Error saving lead" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, lead });
  } catch (err) {
    res.status(500).json({ message: "Error updating lead" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: "Error deleting lead" });
  }
});

module.exports = router;
