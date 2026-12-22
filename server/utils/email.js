const nodemailer = require("nodemailer");

const sendVerificationEmail = async (email, code) => {
    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_HOST || "sandbox.smtp.mailtrap.io",
        port: Number(process.env.MAILTRAP_PORT || 2525),
        auth: {
            user: process.env.MAILTRAP_USER,
            pass: process.env.MAILTRAP_PASS,
        },
    });

    await transporter.sendMail({
        from: process.env.MAIL_FROM || "Restaurant Ordering System <no-reply@example.com>",
        to: email,
        subject: "Verify your account",
        text: `Your verification code is ${code}. It expires in 10 minutes.`,
        html: `<p>Your verification code is <strong>${code}</strong>.</p><p>It expires in 10 minutes.</p>`,
    });
}

module.exports = sendVerificationEmail;
