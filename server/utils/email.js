const sendVerificationEmail = async (email, code) => {
    if (!process.env.MAILTRAP_API_TOKEN || !process.env.MAIL_FROM) {
        throw new Error("Mailtrap API token and sender email are required");
    }

    const response = await fetch("https://send.api.mailtrap.io/api/send", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.MAILTRAP_API_TOKEN}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from: {
                email: process.env.MAIL_FROM,
                name: process.env.MAIL_FROM_NAME || "Restaurant Ordering System",
            },
            to: [{ email }],
            subject: "Verify your account",
            text: `Your verification code is ${code}. It expires in 10 minutes.`,
            html: `<p>Your verification code is <strong>${code}</strong>.</p><p>It expires in 10 minutes.</p>`,
            category: "Account verification",
        }),
    });

    if (!response.ok) {
        throw new Error(`Mailtrap API request failed with status ${response.status}`);
    }
}

module.exports = sendVerificationEmail;
