const { v4: uuidv4 } = require('uuid');

class InMemoryGameStore {
    constructor() {
        this.sessions = new Map();
        this.conversationIdToReference = new Map();
    }

    upsertConversationReference(reference) {
        const key = reference.conversation && reference.conversation.id;
        if (!key) return null;
        this.conversationIdToReference.set(key, reference);
        return key; // targetId
    }

    listConversationTargets() {
        return Array.from(this.conversationIdToReference.keys()).map((id) => ({ targetId: id }));
    }

    getConversationReference(targetId) {
        return this.conversationIdToReference.get(targetId);
    }

    createSession({ colleagueName, photoUrl, stories }) {
        const sessionId = uuidv4();
        const createdAt = Date.now();
        const session = {
            sessionId,
            colleagueName,
            photoUrl,
            stories,
            createdAt,
            votes: [] // { userId, displayName, option, timestamp }
        };
        this.sessions.set(sessionId, session);
        return session;
    }

    getSession(sessionId) {
        return this.sessions.get(sessionId);
    }

    endSession(sessionId) {
        this.sessions.delete(sessionId);
    }

    recordVote(sessionId, userId, displayName, option) {
        const session = this.sessions.get(sessionId);
        if (!session) return { ok: false, reason: 'no_session' };
        if (!['A', 'B', 'C'].includes(option)) return { ok: false, reason: 'bad_option' };

        // one vote per user; keep the first vote
        const already = session.votes.find((v) => v.userId === userId);
        if (already) return { ok: false, reason: 'duplicate' };

        session.votes.push({ userId, displayName, option, timestamp: Date.now() });
        return { ok: true };
    }

    buildSummary(session) {
        const counts = { A: 0, B: 0, C: 0 };
        for (const v of session.votes) {
            if (counts[v.option] !== undefined) counts[v.option] += 1;
        }
        const ordered = session.votes
            .slice()
            .sort((a, b) => a.timestamp - b.timestamp)
            .map((v, idx) => ({
                order: idx + 1,
                displayName: v.displayName,
                option: v.option,
                timestamp: v.timestamp
            }));
        return { counts, ordered, total: session.votes.length };
    }
}

const gameStore = new InMemoryGameStore();

module.exports = { gameStore };


