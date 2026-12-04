// Lines shown on the entry screen, one at a time. Each is a single sentence copied
// word for word from the post it links to; `node scripts/check-splash-quotes.mjs`
// fails if one no longer appears in that post.
//
// The title is the one shown on the screen, kept short; the post may have a longer one.
const splashQuotes = [
  {
    text: 'I will not stop until everyone has frontier intelligence in their reach, no matter where they are or how much money they have.',
    slug: 'open-source-must-win',
    title: 'Open Source must win',
  },
  {
    text: 'I have the souls of Billions of humans in my computer I can call on for wisdom and support.',
    slug: 'open-source-must-win',
    title: 'Open Source must win',
  },
  {
    text: 'If you want to compete at elite levels you must own your own intelligence, otherwise you are compromised.',
    slug: 'its-now-or-never',
    title: "It's NOW or NEVER",
  },
  {
    text: 'I want to choke on the progress, I want to be at the frontier of it.',
    slug: 'on-addiction-and-ai',
    title: 'On addiction and AI',
  },
  {
    text: "If you keep coming back to the keyboard maybe you are not addicted, maybe you're just being who you want to be.",
    slug: 'on-addiction-and-ai',
    title: 'On addiction and AI',
  },
  {
    text: 'Left unchecked your agents will actively delude you, waste your time, and ruin your research.',
    slug: 'dont-trust-your-agents',
    title: 'Don’t trust your agents',
  },
  {
    text: 'You cannot extend an olive branch without putting your weapons down, otherwise how do you know agreement is voluntary?',
    slug: 'pace-or-peace',
    title: 'Pace or Peace?',
  },
  {
    text: 'Once evil is let in, the whole is consumed.',
    slug: 'on-hell-and-evil',
    title: 'On Hell and Evil',
  },
  {
    text: 'Anything outside of hell is heaven.',
    slug: 'on-hell-and-evil',
    title: 'On Hell and Evil',
  },
  {
    text: 'How lonely it is to see and acknowledge the water.',
    slug: 'friend-of-mine',
    title: 'Friend of mine',
  },
  {
    text: 'Together we are difficult to break, alone we are blind, lame, and weak.',
    slug: 'friend-of-mine',
    title: 'Friend of mine',
  },
  {
    text: 'Love is a river that sustains everything around it, veins in the body of something greater.',
    slug: 'love',
    title: 'Love',
  },
  {
    text: 'When you surrender to something greater than yourself even at the risk of losing your own life, then love will find you.',
    slug: 'fear-and-faith',
    title: 'Fear & Faith',
  },
  {
    text: "If you're tired, you have to do it tired.",
    slug: 'free-yourself-one-step-at-a-time',
    title: 'Free yourself one step at a time',
  },
  {
    text: 'Your context is you, and you alone.',
    slug: 'an-audience-of-one',
    title: 'An Audience of One',
  },
  {
    text: 'The labs that own this technology will soon control the world.',
    slug: 'open-source-must-win',
    title: 'Open Source must win',
  },
  {
    text: "I don't want a world for my children that has no free will, no choice.",
    slug: 'open-source-must-win',
    title: 'Open Source must win',
  },
  {
    text: "It's about people and power.",
    slug: 'open-source-must-win',
    title: 'Open Source must win',
  },
  {
    text: 'Intelligence is not an infinite resource, you are competing against a pool of people who get it.',
    slug: 'its-now-or-never',
    title: "It's NOW or NEVER",
  },
  {
    text: 'Your business is not yours, your secrets are not yours, your work is not yours.',
    slug: 'its-now-or-never',
    title: "It's NOW or NEVER",
  },
  {
    text: 'Hardware is the substrate for AGI, without it there will be no scalable intelligence.',
    slug: 'its-now-or-never',
    title: "It's NOW or NEVER",
  },
  {
    text: 'Intelligence is a form of power, it can animate space, it will allow us to create so much our brains cannot begin to imagine.',
    slug: 'on-addiction-and-ai',
    title: 'On addiction and AI',
  },
  {
    text: 'We are all addicted to our tools, and we should stop judging each-other.',
    slug: 'on-addiction-and-ai',
    title: 'On addiction and AI',
  },
  {
    text: 'Evil is a deprivation of love.',
    slug: 'pace-or-peace',
    title: 'Pace or Peace?',
  },
  {
    text: 'I refuse to believe that the realization of my ideals requires your suffering, humiliation, or destruction.',
    slug: 'pace-or-peace',
    title: 'Pace or Peace?',
  },
  {
    text: 'Hell is a lonely place, after all.',
    slug: 'on-hell-and-evil',
    title: 'On Hell and Evil',
  },
  {
    text: 'There is only one pursuit worth existing for, to love and be loved.',
    slug: 'friend-of-mine',
    title: 'Friend of mine',
  },
  {
    text: 'Righteousness has always been a pursuit that brings great pain, to be righteous is to suffer.',
    slug: 'friend-of-mine',
    title: 'Friend of mine',
  },
  {
    text: "It doesn't matter how good of a father you are, you can be better.",
    slug: 'love',
    title: 'Love',
  },
  {
    text: 'I will have faith and not be afraid.',
    slug: 'fear-and-faith',
    title: 'Fear & Faith',
  },
  {
    text: 'Boredom gives rise to thought, which makes way for you to meet yourself.',
    slug: 'free-yourself-one-step-at-a-time',
    title: 'Free yourself one step at a time',
  },
  {
    text: 'It is only by loving that you will be free.',
    slug: 'free-yourself-one-step-at-a-time',
    title: 'Free yourself one step at a time',
  },
  {
    text: "Context is food for the Philosopher's stone.",
    slug: 'an-audience-of-one',
    title: 'An Audience of One',
  },
  {
    text: 'Governments are a big threat to sovereignty over intelligence.',
    slug: 'is-open-source-winning-yet',
    title: 'Is Open Source winning yet?',
  },
  {
    text: 'A Sisyphean push to keep local as close to the frontier as possible, help us push the boulder.',
    slug: 'next-million-users',
    title: 'Next Million Users',
  },
  {
    text: 'One incredible script can confuse thousands of bots for days.',
    slug: 'exploring-the-dark-forest',
    title: 'Exploring the dark forest',
  },
]

export default splashQuotes
