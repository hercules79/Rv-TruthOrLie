const { ActivityHandler, CardFactory, TeamsInfo, TurnContext } = require('botbuilder');
const { gameStore } = require('./storage');

class TruthOrLieBot extends ActivityHandler {
    constructor(conversationState) {
        super();
        this.conversationState = conversationState;

        this.onMessage(async (context, next) => {
            const text = (context.activity.text || '').trim().toLowerCase();

            // Capture conversation reference for admin to target
            const reference = TurnContext.getConversationReference(context.activity);
            gameStore.upsertConversationReference(reference);

            if (text.includes('help')) {
                await context.sendActivity('Hi! I can run Truth or Lie games. An admin can use the web page (tab) to create a session. This message also registers this chat as a valid target.');
            } else {
                await context.sendActivity('I am ready. Use the admin page to start a session.');
            }

            await next();
        });

        this.onMembersAdded(async (context, next) => {
            const reference = TurnContext.getConversationReference(context.activity);
            gameStore.upsertConversationReference(reference);
            await next();
        });

        // Teams Adaptive Card submit actions are handled via onInvokeActivity below

        this.onInvokeActivity = async (context) => {
            // Some Teams clients send card submits as invoke
            const value = context.activity.value || {};
            if (value.type === 'vote') {
                await this.handleSubmit(context);
                return { status: 200 };
            }
            return { status: 200 };
        };
    }

    async run(context) {
        // Handle Adaptive Card Action.Submit posted as normal message
        const value = context.activity.value;
        if (value && value.type === 'vote') {
            await this.handleSubmit(context);
            return;
        }
        await super.run(context);
    }

    async handleSubmit(context) {
        const value = context.activity.value || {};
        const { sessionId, option } = value;
        const user = context.activity.from || { id: 'unknown', name: 'Unknown' };

        if (!sessionId || !option) {
            await context.sendActivity('Vote not accepted: missing session or option.');
            return;
        }

        const result = gameStore.recordVote(sessionId, user.aadObjectId || user.id, user.name, option);
        if (result.ok) {
            await context.sendActivity(`Vote recorded for ${option}.`);
        } else if (result.reason === 'duplicate') {
            await context.sendActivity('You have already voted.');
        } else {
            await context.sendActivity('Vote could not be recorded.');
        }
    }
}

module.exports = { TruthOrLieBot };


