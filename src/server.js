const path = require('path');
const express = require('express');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { ActivityHandler, BotFrameworkAdapter, MemoryStorage, ConversationState } = require('botbuilder');
const { TruthOrLieBot } = require('./truthOrLieBot');
const { gameStore } = require('./storage');
const { createVoteCard, createVotingSummaryCard } = require('./cards');

dotenv.config();

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Serve static admin page
app.use(express.static(path.join(__dirname, '..', 'public')));

// Bot adapter
const adapter = new BotFrameworkAdapter({
    appId: process.env.MicrosoftAppId,
    appPassword: process.env.MicrosoftAppPassword
});

// State (if needed later)
const conversationState = new ConversationState(new MemoryStorage());

// Create bot
const bot = new TruthOrLieBot(conversationState);

// Listen for incoming requests from Bot Framework/Teams
app.post('/api/messages', (req, res) => {
    adapter.processActivity(req, res, async (context) => {
        await bot.run(context);
    });
});

// Helper: ensure we have at least one conversation target captured
app.get('/api/targets', (req, res) => {
    const targets = gameStore.listConversationTargets();
    res.json({ targets });
});

// Admin endpoint: create a session and post a voting card
app.post('/api/session', async (req, res) => {
    const { targetId, colleagueName, photoUrl, storyA, storyB, storyC, votingWindowMs } = req.body || {};

    if (!targetId) {
        return res.status(400).json({ error: 'Missing targetId. Use /api/targets to pick a valid one.' });
    }
    if (!colleagueName || !storyA || !storyB || !storyC) {
        return res.status(400).json({ error: 'Missing required fields: colleagueName, storyA, storyB, storyC' });
    }

    const reference = gameStore.getConversationReference(targetId);
    if (!reference) {
        return res.status(404).json({ error: 'Unknown targetId. Ask someone to @ mention the bot in the channel first.' });
    }

    const session = gameStore.createSession({ colleagueName, photoUrl, stories: { A: storyA, B: storyB, C: storyC } });

    try {
        await adapter.continueConversation(reference, async (turnContext) => {
            const card = createVoteCard({
                sessionId: session.sessionId,
                colleagueName,
                photoUrl,
                stories: session.stories
            });
            await turnContext.sendActivity({ attachments: [card] });
        });
    } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Failed to post vote card:', err);
        return res.status(500).json({ error: 'Failed to post vote card' });
    }

    // Schedule summary
    const windowMs = Number.isFinite(Number(votingWindowMs)) ? Number(votingWindowMs) : 5000;
    setTimeout(async () => {
        const snapshot = gameStore.getSession(session.sessionId);
        if (!snapshot) return;

        try {
            await adapter.continueConversation(reference, async (turnContext) => {
                const summary = gameStore.buildSummary(snapshot);
                const card = createVotingSummaryCard({
                    colleagueName,
                    photoUrl,
                    stories: snapshot.stories,
                    summary
                });
                await turnContext.sendActivity({ attachments: [card] });
            });
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error('Failed to post summary card:', err);
        } finally {
            gameStore.endSession(session.sessionId);
        }
    }, windowMs);

    return res.json({ ok: true, sessionId: session.sessionId, votingWindowMs: windowMs });
});

const port = process.env.PORT || 3978;
app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on http://localhost:${port}`);
});


