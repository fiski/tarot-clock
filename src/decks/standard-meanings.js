// Common upright meanings (the modern Rider-Waite tradition), in plain words.
// Keyed by the exact card name in FULL_DECK. Shown in the lightbox as a reading aid.

export const MEANINGS = {
  // ---------- Major Arcana ----------
  'The Fool': {
    keywords: ['beginnings', 'leap of faith', 'innocence'],
    meaning: 'You step off the edge without knowing where you’ll land. Trust the jump, and travel light.',
  },
  'The Magician': {
    keywords: ['willpower', 'skill', 'making it happen'],
    meaning: 'Everything you need is already on the table. Focus, and turn the idea into something real.',
  },
  'The High Priestess': {
    keywords: ['intuition', 'the unspoken', 'inner knowing'],
    meaning: 'Not everything is said out loud. Be quiet, listen inward, and trust what you already sense.',
  },
  'The Empress': {
    keywords: ['abundance', 'nurture', 'growth'],
    meaning: 'Things grow when they’re cared for. A season of comfort, creativity and plenty.',
  },
  'The Emperor': {
    keywords: ['structure', 'authority', 'stability'],
    meaning: 'Order, rules and a firm hand. Build the frame that lets everything else stand.',
  },
  'The Hierophant': {
    keywords: ['tradition', 'teaching', 'belonging'],
    meaning: 'The proven way, passed down. Learn from a teacher, a tradition or the group you belong to.',
  },
  'The Lovers': {
    keywords: ['love', 'union', 'a choice of the heart'],
    meaning: 'A deep bond, or a choice that shows what you truly value. Choose with your whole self.',
  },
  'The Chariot': {
    keywords: ['drive', 'determination', 'victory'],
    meaning: 'You hold opposing forces together and push forward. Momentum comes from will, not luck.',
  },
  Strength: {
    keywords: ['courage', 'patience', 'gentle control'],
    meaning: 'Real strength is quiet. Calm the wild thing with patience instead of force.',
  },
  'The Hermit': {
    keywords: ['solitude', 'reflection', 'inner guidance'],
    meaning: 'Step away from the noise to find your own answer. A lantern lights only the next step, and that’s enough.',
  },
  'Wheel of Fortune': {
    keywords: ['cycles', 'turning point', 'fate'],
    meaning: 'The wheel turns, and what was down comes up. Change is coming that you don’t fully control.',
  },
  Justice: {
    keywords: ['fairness', 'truth', 'consequences'],
    meaning: 'Cause and effect, weighed honestly. You get what’s fair, so act in a way you can stand behind.',
  },
  'The Hanged Man': {
    keywords: ['pause', 'surrender', 'new perspective'],
    meaning: 'Stop pushing. Hanging still and seeing things upside down shows you what you missed.',
  },
  Death: {
    keywords: ['endings', 'transformation', 'letting go'],
    meaning: 'Something ends so something else can begin. Rarely literal: it’s a door closing, not a life.',
  },
  Temperance: {
    keywords: ['balance', 'moderation', 'patience'],
    meaning: 'Mix things slowly and in the right measure. The middle way, blended with care.',
  },
  'The Devil': {
    keywords: ['temptation', 'attachment', 'feeling trapped'],
    meaning: 'A habit, a want or a fear that holds you. Look closely: the chains are looser than they seem.',
  },
  'The Tower': {
    keywords: ['upheaval', 'sudden change', 'revelation'],
    meaning: 'Something built on a weak base comes down, fast. Painful, but it clears the ground for what’s true.',
  },
  'The Star': {
    keywords: ['hope', 'renewal', 'calm'],
    meaning: 'After the storm, a quiet clear sky. Hope returns and healing begins.',
  },
  'The Moon': {
    keywords: ['illusion', 'uncertainty', 'the subconscious'],
    meaning: 'Not everything is what it seems in this light. Move carefully and trust your instincts over your fears.',
  },
  'The Sun': {
    keywords: ['joy', 'success', 'clarity'],
    meaning: 'Warmth, energy and things going right. A time to be seen and to enjoy it.',
  },
  Judgement: {
    keywords: ['awakening', 'reckoning', 'a calling'],
    meaning: 'A wake-up call. Look back honestly, forgive what needs forgiving, and answer what’s calling you.',
  },
  'The World': {
    keywords: ['completion', 'wholeness', 'arrival'],
    meaning: 'A cycle comes full circle. You’ve arrived, and the next journey starts from here.',
  },

  // ---------- Pentacles ----------
  'Ace of Pentacles': {
    keywords: ['opportunity', 'prosperity', 'a solid start'],
    meaning: 'A seed of something real: a job, an offer, money. Plant it well and it can grow.',
  },
  'Two of Pentacles': {
    keywords: ['juggling', 'adaptability', 'balance'],
    meaning: 'Keeping several things in the air at once. Stay flexible and don’t drop what matters.',
  },
  'Three of Pentacles': {
    keywords: ['teamwork', 'craft', 'collaboration'],
    meaning: 'Building something with others, each bringing their skill. Good work gets noticed.',
  },
  'Four of Pentacles': {
    keywords: ['security', 'holding on', 'control'],
    meaning: 'Holding tight to what you have. Safe, but a closed fist can’t receive anything new.',
  },
  'Five of Pentacles': {
    keywords: ['hardship', 'scarcity', 'feeling left out'],
    meaning: 'A lean, cold stretch of worry about money or belonging. Help is closer than it looks, so ask.',
  },
  'Six of Pentacles': {
    keywords: ['generosity', 'giving and receiving', 'fairness'],
    meaning: 'Giving and receiving help. Share what you have, or accept what’s offered without shame.',
  },
  'Seven of Pentacles': {
    keywords: ['patience', 'assessment', 'long-term growth'],
    meaning: 'You’ve put the work in and now you wait. Step back, look at what’s growing, and decide what deserves more of your time.',
  },
  'Eight of Pentacles': {
    keywords: ['diligence', 'mastery', 'apprenticeship'],
    meaning: 'Head down, learning the craft one piece at a time. Repetition becomes skill.',
  },
  'Nine of Pentacles': {
    keywords: ['independence', 'reward', 'self-sufficiency'],
    meaning: 'You’ve built a comfortable place by your own effort. Enjoy what you’ve earned.',
  },
  'Ten of Pentacles': {
    keywords: ['legacy', 'family wealth', 'long-term success'],
    meaning: 'Lasting security that reaches beyond you: family, home and what you pass on.',
  },
  'Page of Pentacles': {
    keywords: ['study', 'new venture', 'diligence'],
    meaning: 'A beginner with a practical plan. Learn the basics and take the first real step.',
  },
  'Knight of Pentacles': {
    keywords: ['steadiness', 'routine', 'reliability'],
    meaning: 'Slow, steady and thorough. Not exciting, but it gets the job done.',
  },
  'Queen of Pentacles': {
    keywords: ['nurturing', 'practicality', 'comfort'],
    meaning: 'Warm, grounded and resourceful. Look after the home, the body and the budget.',
  },
  'King of Pentacles': {
    keywords: ['wealth', 'leadership', 'security'],
    meaning: 'Success built on patience and good sense. A provider who has made things work.',
  },

  // ---------- Cups ----------
  'Ace of Cups': {
    keywords: ['new love', 'emotional opening', 'joy'],
    meaning: 'Your heart fills up and spills over. A new love, friendship or feeling begins.',
  },
  'Two of Cups': {
    keywords: ['partnership', 'connection', 'mutual attraction'],
    meaning: 'Two people meet halfway. A bond of equals, in love or friendship.',
  },
  'Three of Cups': {
    keywords: ['celebration', 'friendship', 'community'],
    meaning: 'Friends gather and raise a glass. Joy is better shared.',
  },
  'Four of Cups': {
    keywords: ['apathy', 'contemplation', 'missed offers'],
    meaning: 'Bored or withdrawn, you don’t see what’s being offered. Look up.',
  },
  'Five of Cups': {
    keywords: ['loss', 'regret', 'grief'],
    meaning: 'Mourning what spilled. Not everything is lost: turn around and see what’s still standing.',
  },
  'Six of Cups': {
    keywords: ['nostalgia', 'childhood', 'old warmth'],
    meaning: 'Memories and old kindness return. Someone from the past, or a simpler, sweeter feeling.',
  },
  'Seven of Cups': {
    keywords: ['choices', 'fantasy', 'wishful thinking'],
    meaning: 'Too many dreams to choose from, and some are illusions. Pick one and make it real.',
  },
  'Eight of Cups': {
    keywords: ['walking away', 'searching', 'moving on'],
    meaning: 'Leaving something that no longer fills you, even if it looks fine. You go looking for more.',
  },
  'Nine of Cups': {
    keywords: ['contentment', 'wish fulfilled', 'satisfaction'],
    meaning: 'The wish card: you get what you hoped for. Enjoy it.',
  },
  'Ten of Cups': {
    keywords: ['harmony', 'family', 'lasting happiness'],
    meaning: 'Love that lasts, and a home that feels like one. Happiness shared with the people close to you.',
  },
  'Page of Cups': {
    keywords: ['curiosity', 'a tender message', 'sensitivity'],
    meaning: 'A gentle surprise, a creative idea or a tender message. Stay open to feeling.',
  },
  'Knight of Cups': {
    keywords: ['romance', 'charm', 'following the heart'],
    meaning: 'A romantic on a quest, led by feeling. An offer or invitation arrives.',
  },
  'Queen of Cups': {
    keywords: ['compassion', 'intuition', 'emotional depth'],
    meaning: 'Caring, intuitive and calm with feelings, yours and other people’s. She listens.',
  },
  'King of Cups': {
    keywords: ['emotional balance', 'diplomacy', 'calm'],
    meaning: 'Deep feeling, held steady. Stay kind and calm when others are swept away.',
  },

  // ---------- Swords ----------
  'Ace of Swords': {
    keywords: ['clarity', 'breakthrough', 'truth'],
    meaning: 'A clear thought cuts through the fog. The truth, or a decision, arrives sharp and clean.',
  },
  'Two of Swords': {
    keywords: ['indecision', 'stalemate', 'avoidance'],
    meaning: 'Blindfolded between two options, refusing to choose. Not deciding is also a choice.',
  },
  'Three of Swords': {
    keywords: ['heartbreak', 'sorrow', 'painful truth'],
    meaning: 'A painful truth cuts deep. Let it hurt, then let it heal.',
  },
  'Four of Swords': {
    keywords: ['rest', 'recovery', 'retreat'],
    meaning: 'Time to lie down and recover. Rest now, so you can think clearly later.',
  },
  'Five of Swords': {
    keywords: ['conflict', 'hollow victory', 'tension'],
    meaning: 'A fight someone wins at a cost. Ask whether being right is worth what it takes.',
  },
  'Six of Swords': {
    keywords: ['transition', 'moving on', 'calmer waters'],
    meaning: 'Leaving rough water for calmer shores. Not over yet, but heading somewhere better.',
  },
  'Seven of Swords': {
    keywords: ['strategy', 'deception', 'going it alone'],
    meaning: 'Sneaking off with what you can carry. Be clever, but watch for dishonesty, yours or someone else’s.',
  },
  'Eight of Swords': {
    keywords: ['feeling trapped', 'self-doubt', 'restriction'],
    meaning: 'Bound and blindfolded, but the swords don’t touch you. The trap is mostly in your head.',
  },
  'Nine of Swords': {
    keywords: ['anxiety', 'sleepless nights', 'worry'],
    meaning: 'Lying awake with worry. The fears are louder at night than they are in daylight.',
  },
  'Ten of Swords': {
    keywords: ['rock bottom', 'painful ending', 'release'],
    meaning: 'It can’t get worse than this, which means it’s over. Dawn comes after.',
  },
  'Page of Swords': {
    keywords: ['curiosity', 'vigilance', 'new ideas'],
    meaning: 'Sharp, watchful and eager to learn. Ask questions and speak the truth.',
  },
  'Knight of Swords': {
    keywords: ['speed', 'ambition', 'charging ahead'],
    meaning: 'Charging forward full of conviction. Fast and brave, but sometimes reckless.',
  },
  'Queen of Swords': {
    keywords: ['honesty', 'clear judgement', 'independence'],
    meaning: 'Sees things as they are and says so. Clear, fair and hard to fool.',
  },
  'King of Swords': {
    keywords: ['authority', 'intellect', 'truth'],
    meaning: 'Decides by reason, not feeling. Clear rules and a fair, firm judgement.',
  },

  // ---------- Wands ----------
  'Ace of Wands': {
    keywords: ['inspiration', 'new venture', 'spark'],
    meaning: 'A spark of creative fire. A new idea or project wants to begin.',
  },
  'Two of Wands': {
    keywords: ['planning', 'future vision', 'decisions'],
    meaning: 'Looking out over the world, planning your next move. The big picture is in your hands.',
  },
  'Three of Wands': {
    keywords: ['expansion', 'foresight', 'progress'],
    meaning: 'Your ships are out. Plans are moving and the horizon is wider than you thought.',
  },
  'Four of Wands': {
    keywords: ['celebration', 'homecoming', 'milestone'],
    meaning: 'A happy milestone, a homecoming or a party. Stop and celebrate what you’ve built.',
  },
  'Five of Wands': {
    keywords: ['competition', 'friction', 'rivalry'],
    meaning: 'Everyone swinging at once. Competition and clashing ideas, more noise than harm.',
  },
  'Six of Wands': {
    keywords: ['victory', 'recognition', 'success'],
    meaning: 'Riding home to applause. Your effort pays off and people notice.',
  },
  'Seven of Wands': {
    keywords: ['defence', 'perseverance', 'standing your ground'],
    meaning: 'Holding the high ground against challengers. Stand firm for what you believe.',
  },
  'Eight of Wands': {
    keywords: ['speed', 'movement', 'swift action'],
    meaning: 'Things move fast now. News arrives, plans take off, and the wait is over.',
  },
  'Nine of Wands': {
    keywords: ['resilience', 'persistence', 'last stand'],
    meaning: 'Tired and wary, but still standing. One more push and you’re through.',
  },
  'Ten of Wands': {
    keywords: ['burden', 'responsibility', 'overload'],
    meaning: 'Carrying too much on your own. Put some of it down, or ask for help.',
  },
  'Page of Wands': {
    keywords: ['enthusiasm', 'exploration', 'fresh ideas'],
    meaning: 'Excited, curious and ready to try something new. News of a fresh adventure.',
  },
  'Knight of Wands': {
    keywords: ['energy', 'adventure', 'impulsiveness'],
    meaning: 'Fiery and impatient, off on an adventure. Bold moves, without always looking first.',
  },
  'Queen of Wands': {
    keywords: ['confidence', 'warmth', 'determination'],
    meaning: 'Bright, magnetic and sure of herself. She gets things done and draws people in.',
  },
  'King of Wands': {
    keywords: ['vision', 'leadership', 'boldness'],
    meaning: 'A natural leader with a big vision. Inspire others and act on the plan.',
  },
};
