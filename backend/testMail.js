import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendTestMail() {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: "EduQuest OTP Test",
      text: "If you received this, email OTP system works.",
    });

    console.log("EMAIL SENT SUCCESSFULLY");
    console.log(info.response);
  } catch (error) {
    console.error("EMAIL FAILED ❌");
    console.error(error);
  }
}

sendTestMail();