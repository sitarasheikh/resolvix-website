
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 465),
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail({ to, subject, html }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error('Gmail SMTP credentials are not configured.');
  }

  return transporter.sendMail({
    from:
      process.env.BOOKING_FROM_EMAIL ||
      `Resolvix AI <${process.env.SMTP_USER}>`,
    to,
    replyTo: process.env.BOOKING_REPLY_TO || process.env.SMTP_USER,
    subject,
    html,
  });
}
