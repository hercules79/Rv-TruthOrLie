# Truth or Lie for Microsoft Teams

Run Truth-or-Lie intros during Townhalls: Admin creates a session (name, optional photo, 3 stories). The bot posts a voting card to Teams, participants vote once, and a summary auto-posts after the timer.

## Features

- Admin web page (can be pinned as a Teams tab)
- Adaptive Card voting (A/B/C) in a team or group chat
- One vote per user; summary shows counts and ordered voters
- Default 5s window (configurable per session)

## Prerequisites

- Node.js 18+
- Microsoft 365 tenant with Teams
- Bot registration (App ID + Secret)
- Public URL for local dev (ngrok or Dev Tunnels)

## Install & Run

1) Install dependencies

```bash
npm install
```

2) Create `.env`

```ini
PORT=3978
MicrosoftAppId=YOUR_BOT_APP_ID
MicrosoftAppPassword=YOUR_BOT_PASSWORD
PUBLIC_BASE_URL=https://YOUR_PUBLIC_HOST
```

3) Start the server

```bash
npm run dev
```

4) Expose publicly (choose one)

- ngrok: `ngrok http 3978`
- Dev Tunnels: `devtunnel create -p 3978 --allow-anonymous && devtunnel host -p 3978`

Set `PUBLIC_BASE_URL` to the https URL.

## Run with Docker

1) Build the image

```bash
docker build -t truthorlie:latest .
```

2) Run with env vars

```bash
docker run --rm -p 3978:3978 \
  -e PORT=3978 \
  -e MicrosoftAppId=YOUR_BOT_APP_ID \
  -e MicrosoftAppPassword=YOUR_BOT_PASSWORD \
  -e PUBLIC_BASE_URL=https://YOUR_PUBLIC_HOST \
  truthorlie:latest
```

Or using Compose (recommended):

```bash
PUBLIC_BASE_URL=https://YOUR_PUBLIC_HOST \
MicrosoftAppId=YOUR_BOT_APP_ID \
MicrosoftAppPassword=YOUR_BOT_PASSWORD \
docker-compose up --build
```

## Configure the Bot

Set messaging endpoint to:

```
https://YOUR_PUBLIC_HOST/api/messages
```

Enable scopes: team, groupchat, personal. Use the App ID and Secret as `MicrosoftAppId` and `MicrosoftAppPassword`.

## Teams App Manifest

Edit `teamsAppManifest/manifest.json`:

- `${{BOT_ID}}` → your `MicrosoftAppId`
- `${{PUBLIC_BASE_URL}}` → your public base URL (https)
- `${{PUBLIC_HOST}}` → host only (no protocol)

Provide icons in `teamsAppManifest/color.png` (192x192) and `teamsAppManifest/outline.png` (32x32). Zip `manifest.json`, `color.png`, `outline.png` and upload via Teams Developer Portal (Upload a custom app). Add the app to your Team.

## Run a Session

1) In the target channel, @ mention the bot once to register the conversation.
2) Open the admin page at `https://YOUR_PUBLIC_HOST/index.html`.
3) Select the target conversation, fill in name, optional photo URL, and stories A/B/C.
4) Set the voting window (ms), or leave default 5000.
5) Start Session → bot posts the voting card. After the timer, the bot posts the summary.

## Notes

- In-memory storage only. Restarting clears sessions. Swap `InMemoryGameStore` for a persistent store for production.
- Votes use `aadObjectId` when available to enforce one vote per user.

### Required inputs

* MicrosoftAppId: Your bot’s App ID (from Teams Developer Portal or Azure).
* MicrosoftAppPassword: The bot’s client secret.
* PUBLIC_BASE_URL: Your public HTTPS URL (from ngrok or Dev Tunnels), e.g., https://abc123.dev.tunnels.ms.
* Teams App manifest values:
* Replace BOT_ID with MicrosoftAppId.
* Replace PUBLIC_BASE_URL with your HTTPS URL.
* Replace PUBLIC_HOST with the host only (no protocol).
* Provide color.png (192x192) and outline.png (32x32).
* Admin page (to start a session):
* Target conversation: Select after someone @mentions the bot in the desired channel.
* Colleague name
* Story A
* Story B
* Story C

### Optional inputs

* Photo URL (for the colleague)
* Voting window (ms), default 5000
