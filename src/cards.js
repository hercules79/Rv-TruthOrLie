function createVoteCard({ sessionId, colleagueName, photoUrl, stories }) {
    const body = [];
    body.push({ type: 'TextBlock', text: `Truth or Lie: ${colleagueName}`, weight: 'Bolder', size: 'Large' });
    if (photoUrl) {
        body.push({ type: 'Image', url: photoUrl, size: 'Medium', style: 'Person' });
    }
    body.push({ type: 'TextBlock', text: 'Pick which statement you think is TRUE', wrap: true });
    body.push({ type: 'TextBlock', text: `A) ${stories.A}`, wrap: true });
    body.push({ type: 'TextBlock', text: `B) ${stories.B}`, wrap: true });
    body.push({ type: 'TextBlock', text: `C) ${stories.C}`, wrap: true });

    return {
        contentType: 'application/vnd.microsoft.card.adaptive',
        content: {
            type: 'AdaptiveCard',
            version: '1.4',
            body,
            actions: [
                { type: 'Action.Submit', title: 'Vote A', data: { type: 'vote', option: 'A', sessionId } },
                { type: 'Action.Submit', title: 'Vote B', data: { type: 'vote', option: 'B', sessionId } },
                { type: 'Action.Submit', title: 'Vote C', data: { type: 'vote', option: 'C', sessionId } }
            ]
        }
    };
}

function createVotingSummaryCard({ colleagueName, photoUrl, stories, summary }) {
    const body = [];
    body.push({ type: 'TextBlock', text: `Results: ${colleagueName}`, weight: 'Bolder', size: 'Large' });
    if (photoUrl) {
        body.push({ type: 'Image', url: photoUrl, size: 'Medium', style: 'Person' });
    }
    body.push({ type: 'TextBlock', text: 'Voting window closed.', wrap: true });
    body.push({ type: 'TextBlock', text: `A) ${stories.A}`, wrap: true });
    body.push({ type: 'TextBlock', text: `B) ${stories.B}`, wrap: true });
    body.push({ type: 'TextBlock', text: `C) ${stories.C}`, wrap: true });

    const facts = [
        { title: 'Total votes', value: `${summary.total}` },
        { title: 'Votes for A', value: `${summary.counts.A}` },
        { title: 'Votes for B', value: `${summary.counts.B}` },
        { title: 'Votes for C', value: `${summary.counts.C}` }
    ];
    body.push({ type: 'FactSet', facts });

    const items = summary.ordered.map((v) => ({
        type: 'TextBlock',
        wrap: true,
        text: `#${v.order} ${v.displayName} → ${v.option}`
    }));
    body.push({ type: 'Container', items });

    return {
        contentType: 'application/vnd.microsoft.card.adaptive',
        content: {
            type: 'AdaptiveCard',
            version: '1.4',
            body
        }
    };
}

module.exports = { createVoteCard, createVotingSummaryCard };


