const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");

router.post("/forgot-password", async (req, res) => {
  try {
    const { email, role } = req.body;
    if (!email) return res.status(400).json({ msg: "Email is required." });
    const query = role ? { email, role } : { email };
    const user = await User.findOne(query);
    if (!user) return res.status(404).json({ msg: "User not found." });
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetCode = code;
    user.resetCodeExpiry = Date.now() + 10 * 60 * 1000;
    await user.save();
    await sendEmail(
      email,
      "DMT - Password Reset Verification Code",
      `Your verification code is: ${code}\n\nThis code will expire in 10 minutes.`
    );
    return res.json({ msg: "Verification code sent." });
  } catch (err) {
    console.error("forgot-password error:", err);
    return res.status(500).json({ msg: "Server error" });
  }
});

router.post("/verify-code", async (req, res) => {
  try {
    const { email, code, role } = req.body;
    if (!email || !code) return res.status(400).json({ msg: "Email & code are required." });
    const query = role ? { email, role, resetCode: code } : { email, resetCode: code };
    const user = await User.findOne(query);
    if (!user) return res.status(400).json({ msg: "Invalid code or email." });
    if (!user.resetCodeExpiry || user.resetCodeExpiry < Date.now()) return res.status(400).json({ msg: "Code expired." });
    return res.json({ msg: "Code verified." });
  } catch (err) {
    console.error("verify-code error:", err);
    return res.status(500).json({ msg: "Server error" });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { email, code, newPassword, role } = req.body;
    if (!email || !code || !newPassword) return res.status(400).json({ msg: "Email, code and newPassword required." });
    if (newPassword.length < 6) return res.status(400).json({ msg: "Password must be at least 6 characters." });
    const query = role ? { email, role, resetCode: code } : { email, resetCode: code };
    const user = await User.findOne(query);
    if (!user) return res.status(400).json({ msg: "Invalid code or email." });
    if (!user.resetCodeExpiry || user.resetCodeExpiry < Date.now()) return res.status(400).json({ msg: "Code expired." });
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetCode = undefined;
    user.resetCodeExpiry = undefined;
    await user.save();
    return res.json({ msg: "Password updated successfully." });
  } catch (err) {
    console.error("reset-password error:", err);
    return res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
