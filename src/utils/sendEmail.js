const nodemailer = require("nodemailer");

const sendEmail = async (to, text) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Admin Panel" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Password Reset Code",
    text,
  });
};

module.exports = sendEmail;
