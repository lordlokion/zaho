import { intBetween, makeRng, pick, pickN } from "@/lib/seed";

/**
 * Shared, deterministic "full reading" content for the five love & friendship
 * apps. Every field is picked from a large pool using the same result seed, so
 * two different pairs almost never get the same reading twice.
 */

export type RelationshipKind = "love" | "friend" | "soulmate" | "enemy" | "future";

export type RelationshipTrait = { emoji: string; title: string; line: string };
export type RelationshipColor = { name: string; hex: string; meaning: string };
export type RelationshipDay = { name: string; emoji: string; line: string };
export type RelationshipSymbol = { emoji: string; name: string; line: string };
export type RelationshipOutlook = { emoji: string; label: string; line: string };
type OutlookLine = Omit<RelationshipOutlook, "label">;
export type RelationshipMeeting = { emoji: string; title: string; line: string };
export type RelationshipPlace = { emoji: string; name: string; line: string };
export type RelationshipDate = { emoji: string; title: string; line: string };
export type RelationshipAnimal = { emoji: string; name: string; line: string };
export type RelationshipStat = { label: string; value: number };
export type RelationshipTimeline = { emoji: string; label: string; line: string };

export type RelationshipDetails = {
  kind: RelationshipKind;
  traits: [RelationshipTrait, RelationshipTrait];
  breakdown: RelationshipStat[];
  luckyColor: RelationshipColor;
  luckyDay: RelationshipDay;
  symbol: RelationshipSymbol;
  outlook: RelationshipOutlook[];
  meeting: RelationshipMeeting;
  anniversary: { value: string; line: string };
  destination: RelationshipPlace;
  dateIdea: RelationshipDate;
  spiritAnimal: RelationshipAnimal;
  energy: RelationshipStat[];
  timeline: RelationshipTimeline[];
  labels: RelationshipLabels;
};

export type RelationshipLabels = {
  sectionTitle: string;
  sectionNote: string;
  traits: string;
  breakdown: string;
  color: string;
  day: string;
  symbol: string;
  outlook: string;
  meeting: string;
  anniversary: string;
  destination: string;
  dateIdea: string;
  animal: string;
  energy: string;
  timeline: string;
};

const traits: RelationshipTrait[] = [
  { emoji: "🌸", title: "The Garden", line: "nurtures growth, creates beauty and harmony" },
  { emoji: "💨", title: "The Wind", line: "brings freedom, change and fresh perspectives" },
  { emoji: "🌙", title: "The Moon", line: "feels everything deeply and says little about it" },
  { emoji: "☀️", title: "The Sun", line: "walks in and the whole room gets warmer" },
  { emoji: "🔥", title: "The Spark", line: "starts things first and asks questions later" },
  { emoji: "🌊", title: "The Tide", line: "steady, powerful and impossible to rush" },
  { emoji: "🪴", title: "The Greenhouse", line: "keeps everyone alive and never mentions it" },
  { emoji: "🎧", title: "The Aux", line: "controls the emotional weather of every room" },
  { emoji: "📚", title: "The Archive", line: "remembers the version of you from 2019" },
  { emoji: "🧭", title: "The Compass", line: "always knows the direction, never the plan" },
  { emoji: "🕯️", title: "The Candle", line: "soft light, long burn, slightly dramatic" },
  { emoji: "🧃", title: "The Juice Box", line: "small, sweet and dangerously easy to finish" },
  { emoji: "🪩", title: "The Disco Ball", line: "reflects everyone and somehow stays mysterious" },
  { emoji: "🐚", title: "The Shell", line: "pretty on the outside, whole ocean inside" },
  { emoji: "🗝️", title: "The Key", line: "opens things people didn't know were locked" },
  { emoji: "🪞", title: "The Mirror", line: "shows people themselves, gently or otherwise" },
  { emoji: "🧊", title: "The Ice Cube", line: "cool, clear, slower to melt than expected" },
  { emoji: "🌪️", title: "The Tornado", line: "arrives with a plan and leaves with the plot" },
  { emoji: "🧸", title: "The Teddy", line: "safe place, soft edges, surprisingly strong" },
  { emoji: "📡", title: "The Signal", line: "picks up what everyone else missed" },
  { emoji: "🪄", title: "The Wand", line: "makes ordinary days feel like a scene" },
  { emoji: "🧩", title: "The Puzzle Piece", line: "fits where you didn't know there was a gap" },
  { emoji: "🎈", title: "The Balloon", line: "fun, floaty, one bad thought from the ceiling" },
  { emoji: "🌱", title: "The Sprout", line: "quietly becoming, even on the boring days" },
];

const colors: RelationshipColor[] = [
  { name: "Purple Dream", hex: "#8B5CF6", meaning: "spiritual connection, magic, and mystery" },
  { name: "Rose Quartz", hex: "#F472B6", meaning: "soft love, openness, and emotional courage" },
  { name: "Electric Coral", hex: "#FB7185", meaning: "loud chemistry, zero chill, good intentions" },
  { name: "Midnight Blue", hex: "#1E3A8A", meaning: "quiet loyalty and a very active inner world" },
  { name: "Sunbeam", hex: "#FACC15", meaning: "joy, visibility, and main-character warmth" },
  { name: "Sea Glass", hex: "#2DD4BF", meaning: "clear communication and calm under pressure" },
  { name: "Cherry", hex: "#DC2626", meaning: "passion, honesty, and a dramatic entrance" },
  { name: "Lavender Haze", hex: "#A78BFA", meaning: "dreamy intuition and soft boundaries" },
  { name: "Moss", hex: "#4D7C0F", meaning: "slow growth, deep roots, unbothered energy" },
  { name: "Peach Fizz", hex: "#FB923C", meaning: "playful attraction and extremely snackable energy" },
  { name: "Moonstone", hex: "#94A3B8", meaning: "mystery, reflection, and a cool exterior" },
  { name: "Hot Pink", hex: "#DB2777", meaning: "bold affection and absolutely no subtlety" },
];

const days: RelationshipDay[] = [
  { name: "Monday", emoji: "🫠", line: "low-stakes texts and shared complaints" },
  { name: "Tuesday", emoji: "🎧", line: "the perfect day for a playlist handoff" },
  { name: "Wednesday", emoji: "🍜", line: "midweek dinner that turns into a three-hour talk" },
  { name: "Thursday", emoji: "✨", line: "almost-weekend courage and risky flirting" },
  { name: "Friday", emoji: "🎉", line: "date night magic awaits" },
  { name: "Saturday", emoji: "🛼", line: "no plans, all day, somehow ending up together" },
  { name: "Sunday", emoji: "☕", line: "slow morning energy and honest conversations" },
];

const symbols: RelationshipSymbol[] = [
  { emoji: "💕", name: "Double Heart", line: "mutual love and reciprocated feelings. Two hearts beating as one." },
  { emoji: "💌", name: "Paper Plane", line: "a message that finds its way even when the timing is weird." },
  { emoji: "♾️", name: "Infinity", line: "a bond that keeps looping back, even after the plot twist." },
  { emoji: "🧭", name: "Compass", line: "you keep choosing the same direction, even when lost." },
  { emoji: "🔥", name: "Match", line: "one spark, a lot of heat, handle with care." },
  { emoji: "⚓", name: "Anchor", line: "someone stays when the weather changes." },
  { emoji: "🍀", name: "Four-Leaf Clover", line: "lucky timing and a bond that keeps getting another chance." },
  { emoji: "🌙", name: "Crescent Moon", line: "a connection that gets clearer after dark." },
  { emoji: "🗝️", name: "Key", line: "you unlock parts of each other nobody else gets to see." },
  { emoji: "🪶", name: "Feather", line: "lightness, inside jokes, and a bond that doesn't need to be heavy." },
  { emoji: "⭐", name: "Star", line: "a connection that makes ordinary nights feel cinematic." },
  { emoji: "🧩", name: "Puzzle Piece", line: "you fit in a way that's hard to explain to other people." },
];

const meetings: RelationshipMeeting[] = [
  { emoji: "🎵", title: "Live music night", line: "dancing and singing together like old friends" },
  { emoji: "☕", title: "Coffee queue", line: "one order, two straws, instant debrief" },
  { emoji: "🚆", title: "Delayed train", line: "a conversation that made the delay feel intentional" },
  { emoji: "📚", title: "Bookstore aisle", line: "reaching for the same book, pretending not to notice" },
  { emoji: "🎂", title: "Friend's birthday", line: "hiding from the same person, finding each other" },
  { emoji: "🛒", title: "Grocery run", line: "an argument about snacks that became a whole date" },
  { emoji: "🏖️", title: "Beach at sunset", line: "salt in your hair and a conversation you still think about" },
  { emoji: "🎮", title: "Game night", line: "competitive, loud, and somehow flirty" },
  { emoji: "🎨", title: "Gallery opening", line: "pretending to understand the art, understanding each other" },
  { emoji: "🍜", title: "Late-night noodles", line: "the kind of meal that turns into a confession" },
  { emoji: "🐕", title: "Dog park", line: "your dogs met first and made it everyone's problem" },
  { emoji: "🎡", title: "Funfair", line: "screaming on rides and acting like you're not scared" },
];

const destinations: RelationshipPlace[] = [
  { emoji: "🇨🇭", name: "Swiss Alps", line: "snow-capped mountains and cozy cabins" },
  { emoji: "🇯🇵", name: "Kyoto", line: "quiet temples, tiny bars, and a shared umbrella" },
  { emoji: "🇮🇹", name: "Amalfi Coast", line: "sun, lemon trees, and dramatic photos" },
  { emoji: "🇲🇦", name: "Marrakech", line: "spice markets and a rooftop at golden hour" },
  { emoji: "🇮🇸", name: "Iceland", line: "black sand, hot springs, and one very good jacket" },
  { emoji: "🇵🇹", name: "Lisbon", line: "tiled streets, pastries, and views worth the climb" },
  { emoji: "🇹🇭", name: "Chiang Mai", line: "night markets and slow mornings" },
  { emoji: "🇬🇷", name: "Santorini", line: "blue domes, white walls, and main-character sunsets" },
  { emoji: "🇲🇽", name: "Mexico City", line: "art, tacos, and a conversation that lasts all night" },
  { emoji: "🇳🇴", name: "Lofoten", line: "mountains, sea, and a sky that refuses to be normal" },
  { emoji: "🇻🇳", name: "Hội An", line: "lanterns, bikes, and a tailor-made matching outfit" },
  { emoji: "🇰🇪", name: "Diani Beach", line: "warm water, long walks, zero notifications" },
];

const dateIdeas: RelationshipDate[] = [
  { emoji: "🚲", title: "Sunset bike ride", line: "explore new places hand in hand" },
  { emoji: "🍜", title: "Late-night ramen", line: "split one bowl and argue about the last bite" },
  { emoji: "🎨", title: "Paint-and-sip", line: "produce two terrible paintings and one good memory" },
  { emoji: "🎧", title: "Playlist swap", line: "one song each, no skips, no judgement" },
  { emoji: "🛍️", title: "Thrift challenge", line: "build each other an outfit for under 500" },
  { emoji: "🎬", title: "Bad movie night", line: "the worse the film, the better the commentary" },
  { emoji: "🥾", title: "Sunrise hike", line: "complain the whole way up, feel smug at the top" },
  { emoji: "🍳", title: "Cook-off", line: "same recipe, two kitchens, one very biased judge" },
  { emoji: "🎤", title: "Karaoke booth", line: "one hour, zero vocal training, full commitment" },
  { emoji: "🌌", title: "Stargazing", line: "drive somewhere dark and pretend you know constellations" },
  { emoji: "🧺", title: "Picnic with no plan", line: "snacks, a blanket, and nowhere else to be" },
  { emoji: "🎟️", title: "Arcade night", line: "loser buys dessert, winner picks the next date" },
];

const animals: RelationshipAnimal[] = [
  { emoji: "🐺", name: "Wolf", line: "Loyal and dedicated. You value deep, lifelong partnerships." },
  { emoji: "🦊", name: "Fox", line: "Clever, playful, and always three steps ahead of the group chat." },
  { emoji: "🐢", name: "Turtle", line: "Slow to open up, impossible to rush, worth the wait." },
  { emoji: "🦋", name: "Butterfly", line: "You transform every few chapters and make it look effortless." },
  { emoji: "🐙", name: "Octopus", line: "You can hold a lot at once and still make it look casual." },
  { emoji: "🦉", name: "Owl", line: "You notice everything and choose your words carefully." },
  { emoji: "🐝", name: "Bee", line: "Small, social, and responsible for a surprising amount of magic." },
  { emoji: "🐬", name: "Dolphin", line: "Playful, intuitive, and allergic to a boring conversation." },
  { emoji: "🐈", name: "Cat", line: "Affectionate on your terms and mysterious by default." },
  { emoji: "🦌", name: "Deer", line: "Gentle, alert, and quietly stronger than people assume." },
  { emoji: "🐧", name: "Penguin", line: "You find your person and then refuse to do life alone." },
  { emoji: "🦁", name: "Lion", line: "Protective, proud, and softest with the people you trust." },
];

const highOutlook: OutlookLine[] = [
  { emoji: "🌱", line: "Growing into something you both choose, over and over." },
  { emoji: "🏡", line: "Building a life with room for both of you." },
  { emoji: "🔥", line: "Still finding new reasons to stay curious about each other." },
  { emoji: "📖", line: "A story that keeps getting better because you keep writing it." },
  { emoji: "🌞", line: "Warm, steady, and a little too smug about how well it's going." },
  { emoji: "💫", line: "The kind of bond other people quietly study." },
];

const midOutlook: OutlookLine[] = [
  { emoji: "🌤️", line: "Good, with a few clouds that need honest conversations." },
  { emoji: "🪴", line: "Growing slowly — patience and communication will strengthen your bond." },
  { emoji: "🎢", line: "Fun, unpredictable, and better when you talk about the hard parts." },
  { emoji: "🧩", line: "A connection with real potential and a few missing pieces." },
  { emoji: "🌊", line: "Steady enough to build on, messy enough to stay interesting." },
  { emoji: "🔑", line: "Commitment and communication are your keys." },
];

const lowOutlook: OutlookLine[] = [
  { emoji: "🌱", line: "Developing slowly — care, curiosity, and honesty will do the work." },
  { emoji: "🧭", line: "The direction is unclear, but the map is still open." },
  { emoji: "🛠️", line: "A connection that needs maintenance, not magic." },
  { emoji: "🌧️", line: "Some seasons are just about getting through together." },
  { emoji: "🎬", line: "A plot twist, not a final chapter." },
  { emoji: "🔍", line: "Worth investigating before you plan the wedding." },
];

const anniversaryLines = [
  "an unforgettable journey begins ✈️",
  "the first inside joke becomes a personality trait",
  "you stop pretending you're not obsessed",
  "a small tradition starts and refuses to leave",
  "your friends begin placing bets",
  "one trip, two photos, zero regrets",
  "the group chat starts using your names as one word",
  "a soft launch that everyone saw coming",
  "the first big fight, followed by the first big apology",
  "you accidentally become each other's emergency contact",
  "a playlist hits 100 songs and nobody admits why",
  "a quiet promise becomes the loudest thing in the room",
];

const timelineLines: Record<RelationshipKind, string[]> = {
  love: [
    "You stop explaining the inside jokes and start building new ones.",
    "The first real argument proves you can come back from it.",
    "You start planning things in months instead of weekends.",
    "A shared routine becomes the best part of the day.",
    "You meet each other's people and survive the group chat.",
    "One of you says 'we' without noticing. Nobody corrects it.",
    "A trip goes slightly wrong and somehow becomes the best story.",
    "You learn the difference between chemistry and consistency.",
    "The tiny annoying thing becomes fond instead of fatal.",
    "You choose each other on a very ordinary Tuesday.",
    "The relationship stops being a plot and starts being a place.",
    "You realise the future is less scary with a witness.",
  ],
  friend: [
    "You stop keeping score of who texted first.",
    "The group chat names you as a unit and never explains why.",
    "One bad day proves who actually shows up.",
    "You develop a shared language that annoys everyone else.",
    "A trip or a crisis makes the friendship permanent.",
    "You can go quiet for a week and pick up mid-sentence.",
    "You start celebrating the small wins louder than the big ones.",
    "The inside jokes need a legal disclaimer.",
    "You become each other's emergency contact, emotionally.",
    "Someone moves away and the friendship refuses to shrink.",
    "You realise you've been adulting together this whole time.",
    "The friendship becomes the longest relationship you've kept.",
  ],
  soulmate: [
    "A random detail becomes the sign you can't ignore.",
    "The first conversation feels like a continuation, not a start.",
    "You almost miss each other and the universe intervenes.",
    "A song starts following you both around.",
    "The timing finally stops being a problem.",
    "You meet in a place neither of you planned to be.",
    "The first date lasts long enough to become a story.",
    "You recognise each other before you understand why.",
    "A small promise gets made and quietly kept.",
    "The connection becomes less mysterious and more real.",
    "You stop looking for signs because you're living one.",
    "The initial was right, but the name is only the beginning.",
  ],
  enemy: [
    "The first suspicious fry incident is officially documented.",
    "One borrowed item never returns from the crime scene.",
    "A group chat screenshot surfaces at the worst time.",
    "You call a truce over food and nobody believes it.",
    "The evidence log gets longer than the apology.",
    "You realise you're competing for the same thing.",
    "A public compliment turns out to be a tactical move.",
    "You both show up for someone else and forget to fight.",
    "The distance increases, then a wedding invitation appears.",
    "You become weirdly reliable in a minor emergency.",
    "A shared enemy makes the beef feel nostalgic.",
    "You keep each other close. Very close. Suspiciously close.",
  ],
  future: [
    "The first shared purchase creates a whole personality.",
    "You argue about furniture and accidentally plan a life.",
    "A pet enters the story and takes over the plot.",
    "One of you gets promoted and the other gets emotional.",
    "A trip tests the itinerary and the relationship.",
    "You become regulars somewhere and feel unreasonably proud.",
    "A family event makes the relationship feel official.",
    "You survive a renovation, a move, or a very bad haircut.",
    "The group chat starts asking about rings. You change the subject.",
    "A quiet Sunday becomes the blueprint for the next decade.",
    "You realise the boring parts are the good parts.",
    "You look up and the future has already started.",
  ],
};

const config: Record<
  RelationshipKind,
  {
    labels: RelationshipLabels;
    breakdown: string[];
    energy: string[];
    timelineLabels: string[];
  }
> = {
  love: {
    labels: {
      sectionTitle: "the full love reading",
      sectionNote: "Not just a percentage. The algorithm made a whole mood board and it has opinions.",
      traits: "personality match traits",
      breakdown: "match breakdown",
      color: "lucky love color",
      day: "lucky love day",
      symbol: "love symbol meaning",
      outlook: "long-term love outlook",
      meeting: "first meeting vibe",
      anniversary: "anniversary forecast",
      destination: "perfect travel destination",
      dateIdea: "perfect date idea",
      animal: "your love spirit animal",
      energy: "relationship energy balance",
      timeline: "relationship timeline",
    },
    breakdown: ["Passion", "Trust", "Fun", "Long Term"],
    energy: ["Romance Energy", "Friendship Energy", "Adventure Energy", "Peace Energy"],
    timelineLabels: ["1 year", "3 years", "5 years", "10+ years"],
  },
  friend: {
    labels: {
      sectionTitle: "the full friendship reading",
      sectionNote: "The algorithm looked at the group chat, the fries and the lore. It has receipts.",
      traits: "friendship archetypes",
      breakdown: "friendship breakdown",
      color: "lucky friendship color",
      day: "lucky hangout day",
      symbol: "friendship symbol",
      outlook: "long-term friendship outlook",
      meeting: "origin story vibe",
      anniversary: "friendship anniversary forecast",
      destination: "perfect trip together",
      dateIdea: "perfect hangout idea",
      animal: "your friendship spirit animal",
      energy: "friendship energy balance",
      timeline: "friendship timeline",
    },
    breakdown: ["Loyalty", "Laughter", "Trust", "Chaos"],
    energy: ["Loyalty Energy", "Chaos Energy", "Comfort Energy", "Adventure Energy"],
    timelineLabels: ["1 year", "3 years", "5 years", "10+ years"],
  },
  soulmate: {
    labels: {
      sectionTitle: "the full cosmic reading",
      sectionNote: "The initial was only the trailer. Here is the rest of the universe's extremely detailed pitch.",
      traits: "soulmate archetypes",
      breakdown: "cosmic match breakdown",
      color: "lucky soulmate color",
      day: "lucky manifestation day",
      symbol: "soulmate symbol",
      outlook: "long-term soulmate outlook",
      meeting: "how you'll recognise them",
      anniversary: "when the story starts",
      destination: "where you'll meet",
      dateIdea: "first date energy",
      animal: "your soulmate spirit animal",
      energy: "cosmic energy balance",
      timeline: "soulmate timeline",
    },
    breakdown: ["Cosmic Pull", "Timing", "Chemistry", "Destiny"],
    energy: ["Intuition Energy", "Romance Energy", "Adventure Energy", "Patience Energy"],
    timelineLabels: ["the sign", "the meeting", "the first date", "the long haul"],
  },
  enemy: {
    labels: {
      sectionTitle: "the full investigation",
      sectionNote: "A threat report with lore, lucky charms and a suspicious amount of detail.",
      traits: "frenemy archetypes",
      breakdown: "threat breakdown",
      color: "lucky escape color",
      day: "watch-your-back day",
      symbol: "frenemy symbol",
      outlook: "long-term threat outlook",
      meeting: "first offence vibe",
      anniversary: "beef anniversary forecast",
      destination: "where to avoid them",
      dateIdea: "perfect petty activity",
      animal: "your frenemy spirit animal",
      energy: "suspicion energy balance",
      timeline: "beef timeline",
    },
    breakdown: ["Jealousy", "Trust", "Petty", "Loyalty"],
    energy: ["Suspicion Energy", "Petty Energy", "Truce Energy", "Chaos Energy"],
    timelineLabels: ["this week", "3 months", "1 year", "eventually"],
  },
  future: {
    labels: {
      sectionTitle: "the full couple forecast",
      sectionNote: "The next few years, plus the tiny details that make the timeline feel weirdly real.",
      traits: "couple archetypes",
      breakdown: "forecast breakdown",
      color: "lucky couple color",
      day: "lucky date night",
      symbol: "couple symbol",
      outlook: "long-term couple outlook",
      meeting: "where it started vibe",
      anniversary: "next anniversary forecast",
      destination: "trip you'll actually take",
      dateIdea: "perfect date idea",
      animal: "your couple spirit animal",
      energy: "relationship energy balance",
      timeline: "relationship timeline",
    },
    breakdown: ["Passion", "Trust", "Fun", "Long Term"],
    energy: ["Romance Energy", "Friendship Energy", "Adventure Energy", "Peace Energy"],
    timelineLabels: ["1 year", "3 years", "5 years", "10+ years"],
  },
};

function around(rng: () => number, base: number, spread: number): number {
  return Math.max(28, Math.min(99, base + intBetween(rng, -spread, spread)));
}

export function buildRelationshipDetails(
  seed: string,
  kind: RelationshipKind,
  score: number,
): RelationshipDetails {
  const rng = makeRng(`${seed}|${kind}|details`);
  const cfg = config[kind];
  const [firstTrait, secondTrait] = pickN(rng, traits, 2);

  const breakdown = cfg.breakdown.map((label, index) => ({
    label,
    value: index === 0 ? Math.max(32, Math.min(99, score)) : around(rng, score, 16),
  }));

  const energy = cfg.energy.map((label, index) => ({
    label,
    value: index === 0 ? around(rng, score, 12) : around(rng, 70, 18),
  }));

  const outlookBucket = score >= 80 ? highOutlook : score >= 55 ? midOutlook : lowOutlook;
  const outlookPick = pickN(rng, outlookBucket, 3);
  const outlook = ["1 Year Outlook", "5 Years Outlook", "Lifetime Potential"].map((label, index) => ({
    ...outlookPick[index],
    label,
  }));

  const timelineLinesForKind = pickN(rng, timelineLines[kind], 4);
  const timeline = cfg.timelineLabels.map((label, index) => ({
    emoji: ["🤝", "💖", "💍", "🌟"][index] ?? "✨",
    label,
    line: timelineLinesForKind[index],
  }));

  return {
    kind,
    traits: [firstTrait, secondTrait],
    breakdown,
    luckyColor: pick(rng, colors),
    luckyDay: pick(rng, days),
    symbol: pick(rng, symbols),
    outlook,
    meeting: pick(rng, meetings),
    anniversary: {
      value: `${intBetween(rng, 6, 36)} months`,
      line: pick(rng, anniversaryLines),
    },
    destination: pick(rng, destinations),
    dateIdea: pick(rng, dateIdeas),
    spiritAnimal: pick(rng, animals),
    energy,
    timeline,
    labels: cfg.labels,
  };
}
