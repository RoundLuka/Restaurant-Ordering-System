const sendVerificationEmail = async (email, code) => {
    if (!process.env.GMAIL_GATEWAY_URL || !process.env.GMAIL_GATEWAY_SECRET) {
        throw new Error("Gmail gateway URL and secret are required");
    }

    const response = await fetch(process.env.GMAIL_GATEWAY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            secret: process.env.GMAIL_GATEWAY_SECRET,
            email,
            code: String(code),
        }),
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(`Gmail gateway request failed with status ${response.status}`);
    }

    if (!result || !result.success) {
        throw new Error("Gmail gateway could not send the verification email");
    }
}

module.exports = sendVerificationEmail;
