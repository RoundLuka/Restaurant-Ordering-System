function doPost(e) {
    try {
        const data = JSON.parse(e.postData.contents);
        const gatewaySecret = PropertiesService.getScriptProperties().getProperty("GMAIL_GATEWAY_SECRET");

        if (!gatewaySecret || data.secret !== gatewaySecret) {
            return sendJson({ success: false });
        }

        const email = String(data.email || "").trim();
        const code = String(data.code || "").trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code)) {
            return sendJson({ success: false });
        }

        MailApp.sendEmail({
            to: email,
            subject: "Verify your Restaurant Ordering System account",
            body: "Your verification code is " + code + ". It expires in 10 minutes.",
            htmlBody: "<p>Your verification code is <strong>" + code + "</strong>.</p><p>It expires in 10 minutes.</p>",
            name: "Restaurant Ordering System",
        });

        return sendJson({ success: true });
    } catch (error) {
        return sendJson({ success: false });
    }
}

function sendJson(data) {
    return ContentService
        .createTextOutput(JSON.stringify(data))
        .setMimeType(ContentService.MimeType.JSON);
}
