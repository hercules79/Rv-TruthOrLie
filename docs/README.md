True Story (1 True, 2 Lies) – Microsoft Teams Meeting App

What this does

Admin tab to set up colleague name, photo, 3 stories, and mark which is true. Optional slide template image.
Posts a voting card into the meeting chat with A/B/C options.
Voting auto-closes after 5 seconds.
Results page shows all votes in the exact order they arrived (with user names and timestamps).
Quick start

Prerequisites
Node.js 18+
An Azure Bot registration (MicrosoftAppId and MicrosoftAppPassword)
A public URL for your app (ngrok or Azure App Service). For local dev: ngrok http 3978
Configure
Copy .env.example to .env and fill in values.
PublicBaseUrl must be your public URL, e.g., https://YOUR-NGROK-ID.ngrok.io
Set your bot’s messaging endpoint to https://YOUR_PUBLIC_URL/api/messages
Install and run
npm install
npm start
Package the Teams app
Update manifest/manifest.json: replace YOUR_TUNNEL_URL, YOUR_TUNNEL_HOST, and IDs as needed.
Put your icons into manifest/color.png (192x192) and manifest/outline.png (32x32). The included placeholders are valid but you can replace with branded icons.
Zip the manifest folder contents (manifest.json, color.png, outline.png) into manifest.zip.
Sideload into Teams
Teams > Apps > Manage your apps > Upload an app > Upload a custom app > Upload manifest.zip
Add the app to your meeting and pin the “True Story Admin” meeting tab.
Use it
In the meeting, open the “True Story Admin” tab, create a session, click Start Voting.
The bot posts a voting card to the chat.
After 5 seconds, a results link is posted; or open the “True Story Results” meeting tab.
Notes

No database required for demo; data is in-memory. For production, plug in Azure Table/Blob/SQL or SQLite.
The app automatically discovers the meeting chat conversation and serviceUrl when the app is installed in the meeting (no manual IDs needed).
For environments where Action.Execute payloads differ, the handler extracts choiceIndex from multiple possible payload shapes.
To deploy to Azure App Service:
Set the App Settings for MicrosoftAppId, MicrosoftAppPassword, PublicBaseUrl, and PORT (e.g., 3978).
Update bot messaging endpoint.
Optional: build and run with Docker:
docker build -t true-story-teams .
docker run -p 3978:3978 --env-file .env true-story-teams