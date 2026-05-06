import nodemailer from "nodemailer";

if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASS) {
  console.warn(
    "[Email] EMAIL_USER or EMAIL_APP_PASS not set — email sending will fail",
  );
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASS,
  },
});

// const transporter = nodemailer.createTransport({
//   host: "smtp.resend.com",
//   port: 465,
//   secure: true,
//   auth: {
//     user: "resend", // cố định
//     pass: process.env.RESEND_API_KEY, // API key
//   },
// });

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async (options: SendEmailOptions): Promise<void> => {
  await transporter.sendMail({
    from: `"ent-noreply" <${process.env.EMAIL_USER}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
  });
};
