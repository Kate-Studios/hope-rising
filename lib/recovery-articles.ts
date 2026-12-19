export type Article = {
    title: string
    summary: string
    body: string
    featured: boolean
}

export const articleSlug = /^[a-z0-9]+(-[a-z0-9]+)*$/

export const starterArticles = {
    'recognizing-triggers': {
        title: 'Recognizing your triggers',
        summary: 'Use one recent moment to spot a situation you can plan for.',
        body: `Think of one recent urge. What were you doing just before it showed up? Maybe you were scrolling in bed, coming home after a stressful day, or sitting alone with nothing planned. Describe the situation in plain language.

Pick one part of that situation you can change. If scrolling in bed keeps showing up, try charging your phone outside the bedroom tonight. If the first hour after work is difficult, decide what you'll do when you get home.

Try this: Write one sentence you can use tonight. "If I start scrolling in bed, I'll put my phone on the charger in the kitchen."`,
        featured: false,
    },
    'when-an-urge-hits': {
        title: 'What to do when an urge hits',
        summary: 'Choose one small action you can take in the moment.',
        body: `Put down what you're holding and take a few comfortable breaths. Give yourself a moment to decide what you want to do next.

Pick one action you can do right now. Close the tab, step into another room, or text someone you trust. Choose something that fits where you are and what you can do.

Try this: Choose your next step ahead of time. "When I feel stuck scrolling, I'll put the phone down and walk to the kitchen."`,
        featured: true,
    },
    'reflecting-after-a-setback': {
        title: 'Reflecting after a setback',
        summary: 'Look at what happened and choose an adjustment for next time.',
        body: `When you're ready, describe what happened the way you'd tell someone you trust. Start with the situation and the choices you made.

Think of one moment when a different choice was possible. Maybe you could have left the room sooner or made a plan for time you usually spend alone. Choose an adjustment you can try next time.

Try this: Write down what happened just before the setback and what would make your next choice easier.`,
        featured: false,
    },
} satisfies Record<string, Article>