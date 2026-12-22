# Gmail email gateway

This Google Apps Script sends account verification emails from the Gmail account that owns the script. Render's free web services cannot send Gmail SMTP traffic, so the API calls this HTTPS web app instead.

## Set it up

1. Sign in to the project Gmail account and open [Google Apps Script](https://script.google.com/).
2. Create a new project and replace the editor contents with `Code.gs` from this folder.
3. Open **Project Settings** and add a script property named `GMAIL_GATEWAY_SECRET`. Set its value to a long random secret. Keep this value private.
4. Click **Deploy → New deployment**, choose **Web app**, set **Execute as** to your account, and set access to **Anyone**. Click **Deploy** and approve Google's permissions to send email.
5. Copy the deployed web app URL ending in `/exec`.
6. In Render, set `GMAIL_GATEWAY_URL` to that URL and `GMAIL_GATEWAY_SECRET` to the exact same secret from step 3. Save the environment changes to restart the API.

The gateway only accepts a recipient email and a six-digit verification code. The code and shared secret travel from Render to Google over HTTPS. Do not put either value in frontend code or commit your real secret.

Consumer Gmail accounts have a Google Apps Script limit of 100 email recipients per day. Google can change this quota.
