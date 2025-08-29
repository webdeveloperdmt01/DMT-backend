const nodemailer = require("nodemailer");

async function sendEmail(to, subject, message, isHtml = true) {
  try {
    let transporter;

    if (
      process.env.EMAIL_HOST &&
      process.env.EMAIL_PORT &&
      process.env.EMAIL_USER &&
      process.env.EMAIL_PASS
    ) {
      transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT),
        secure: Number(process.env.EMAIL_PORT) === 465,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    } else if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    } else {
      throw new Error("Email credentials not configured in environment variables");
    }

    const htmlContent = `
      <div style="font-family: 'Syne', Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #f89e1b; font-family: 'Syne', Arial, sans-serif;">Digital Market Tap</h2>
        <p>Hello,</p>
        <p style="font-family: 'Syne', Arial, sans-serif;">${message}</p>
        <p style="margin-top: 20px; font-family: 'Syne', Arial, sans-serif;">If you did not request this, please ignore this email.</p>
        <hr>
        <p style="font-size: 12px; color: #888; font-family: 'Syne', Arial, sans-serif;">© ${new Date().getFullYear()} Digital Market Tap. All rights reserved.</p>
      </div>
    `;

    const info = await transporter.sendMail({
      from: `"Digital Market Tap" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to,
      subject,
      [isHtml ? "html" : "text"]: isHtml ? htmlContent : message,
    });

    console.log(`Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error("Error sending email:", err.message);
    throw err;
  }
}

module.exports = sendEmail;
