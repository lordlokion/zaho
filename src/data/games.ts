import { lazy, type ComponentType, type LazyExoticComponent } from "react";

export type CategoryId = "love" | "personality" | "chaos" | "group";

export const categories: Array<{ id: CategoryId; label: string; blurb: string; accent: string }> = [
  {
    id: "love",
    label: "Love & friendship",
    blurb: "Find out who you're actually compatible with. Science not included.",
    accent: "#D81B60",
  },
  {
    id: "personality",
    label: "Personality & identity",
    blurb: "A whole identity, generated from a handful of suspiciously specific questions.",
    accent: "#6D28D9",
  },
  {
    id: "chaos",
    label: "Funny & unhinged",
    blurb: "Roasts, fake headlines and imaginary careers. Handle with care.",
    accent: "#C2410C",
  },
  {
    id: "group",
    label: "Group chat games",
    blurb: "Things to send to friends, family, and that one situationship.",
    accent: "#0E7490",
  },
];

export type GameMeta = {
  slug: string;
  title: string;
  tagline: string;
  emoji: string;
  accent: string;
  category: CategoryId;
  categoryLabel: string;
  time: string;
  tags: string[];
  keywords: string;
};

const labels: Record<CategoryId, string> = {
  love: "love & friendship",
  personality: "personality",
  chaos: "chaos",
  group: "group chat",
};

type Seed = Omit<GameMeta, "categoryLabel">;

const seed: Seed[] = [
  {
    slug: "love",
    title: "Love Percentage Calculator",
    tagline: "Two names, one extremely scientific compatibility score. Screenshot the good ones.",
    emoji: "❤️",
    accent: "#D81B60",
    category: "love",
    time: "20 sec",
    tags: ["couples", "shipping"],
    keywords: "love calculator compatibility percentage couple crush",
  },
  {
    slug: "best-friend",
    title: "Best Friend Test",
    tagline: "Enter two friends and discover if you're soulmates or just trauma-bonded.",
    emoji: "🫂",
    accent: "#D81B60",
    category: "love",
    time: "20 sec",
    tags: ["friendship", "duo"],
    keywords: "best friend test friendship level bff",
  },
  {
    slug: "soulmate",
    title: "Soulmate Initial Predictor",
    tagline: "The universe has a first letter for your person. It's definitely a real letter.",
    emoji: "💌",
    accent: "#D81B60",
    category: "love",
    time: "15 sec",
    tags: ["manifesting", "soulmate"],
    keywords: "soulmate initial letter predictor love",
  },
  {
    slug: "secret-enemy",
    title: "Secret Enemy Detector",
    tagline: "Two names. One highly accurate threat report. Watch your fries.",
    emoji: "😭",
    accent: "#D81B60",
    category: "love",
    time: "20 sec",
    tags: ["frenemies", "chaos"],
    keywords: "secret enemy detector frenemy friendship",
  },
  {
    slug: "couple-future",
    title: "Couple Future Predictor",
    tagline: "Your next nine years, predicted with zero accuracy and full confidence.",
    emoji: "🔮",
    accent: "#D81B60",
    category: "love",
    time: "25 sec",
    tags: ["couples", "timeline"],
    keywords: "couple future predictor relationship timeline",
  },
  {
    slug: "personality-type",
    title: "What Type of Person Are You?",
    tagline: "Eight questions between you and a label you'll put in your bio.",
    emoji: "🧠",
    accent: "#6D28D9",
    category: "personality",
    time: "70 sec",
    tags: ["quiz", "archetype"],
    keywords: "personality type quiz archetype overthinker",
  },
  {
    slug: "aura",
    title: "Aura Color Generator",
    tagline: "Name, birthday and three quick vibes, decoded into the color of your energy.",
    emoji: "🪻",
    accent: "#6D28D9",
    category: "personality",
    time: "30 sec",
    tags: ["aura", "birthday", "quiz"],
    keywords: "aura color generator birthday energy",
  },
  {
    slug: "character",
    title: "Which Character Are You?",
    tagline: "Answer nine questions. Meet the original character you've been all along.",
    emoji: "🎭",
    accent: "#6D28D9",
    category: "personality",
    time: "90 sec",
    tags: ["quiz", "character"],
    keywords: "which character are you quiz fictional",
  },
  {
    slug: "brand",
    title: "Name to Brand Generator",
    tagline: "A name, three taste decisions and a luxury label. Est. whenever you feel like it.",
    emoji: "🖋️",
    accent: "#6D28D9",
    category: "personality",
    time: "30 sec",
    tags: ["branding", "luxury", "quiz"],
    keywords: "name to brand generator luxury logo",
  },
  {
    slug: "lifestyle",
    title: "Your Future Lifestyle",
    tagline: "Three instincts in. A wildly specific house, job and coffee order out.",
    emoji: "🌴",
    accent: "#6D28D9",
    category: "personality",
    time: "30 sec",
    tags: ["future", "manifest", "quiz"],
    keywords: "future lifestyle predictor rich house",
  },
  {
    slug: "roast",
    title: "Roast My Name",
    tagline: "A personalised roast, generated with love and absolutely no mercy.",
    emoji: "🔥",
    accent: "#C2410C",
    category: "chaos",
    time: "15 sec",
    tags: ["roast", "savage"],
    keywords: "roast my name funny insult generator",
  },
  {
    slug: "fake-news",
    title: "Fake News Headline Generator",
    tagline: "Your name, three editorial decisions and a headline nobody fact-checked.",
    emoji: "📰",
    accent: "#C2410C",
    category: "chaos",
    time: "30 sec",
    tags: ["headlines", "satire", "quiz"],
    keywords: "fake news headline generator funny newspaper",
  },
  {
    slug: "superpower",
    title: "Superpower Generator",
    tagline: "Three classified decisions. One power. A side effect that does most of the work.",
    emoji: "🦸",
    accent: "#C2410C",
    category: "chaos",
    time: "30 sec",
    tags: ["hero", "powers", "quiz"],
    keywords: "superpower generator funny power",
  },
  {
    slug: "salary",
    title: "Fake Salary Predictor",
    tagline: "Your imaginary net worth, broken down into very real perks.",
    emoji: "💸",
    accent: "#C2410C",
    category: "chaos",
    time: "15 sec",
    tags: ["money", "career"],
    keywords: "fake salary predictor income job",
  },
  {
    slug: "villain",
    title: "Villain Name Generator",
    tagline: "Every hero needs an origin story. Yours starts with a mild inconvenience.",
    emoji: "🖤",
    accent: "#C2410C",
    category: "chaos",
    time: "15 sec",
    tags: ["villain", "lore"],
    keywords: "villain name generator evil identity",
  },
  {
    slug: "who-knows-me",
    title: "Who Knows Me Better?",
    tagline: "Build a tiny quiz about yourself. Send the link. Watch friendships end.",
    emoji: "🕵️",
    accent: "#0E7490",
    category: "group",
    time: "2 min",
    tags: ["friends", "link"],
    keywords: "who knows me better quiz friends link",
  },
  {
    slug: "guess-my-age",
    title: "Guess My Age",
    tagline: "Pass the phone around. Everyone guesses. Only you know the truth.",
    emoji: "🫣",
    accent: "#0E7490",
    category: "group",
    time: "1 min",
    tags: ["party", "photo"],
    keywords: "guess my age challenge party game",
  },
  {
    slug: "this-or-that",
    title: "This or That Challenge",
    tagline: "Eight impossible choices later, you get a personality card to defend.",
    emoji: "⚖️",
    accent: "#0E7490",
    category: "group",
    time: "60 sec",
    tags: ["challenge", "choices"],
    keywords: "this or that challenge quiz personality",
  },
  {
    slug: "rank-friends",
    title: "Rank Your Friends",
    tagline: "Add five names. Receive five extremely official friendship titles.",
    emoji: "🏆",
    accent: "#0E7490",
    category: "group",
    time: "30 sec",
    tags: ["friends", "titles"],
    keywords: "rank your friends funny titles group",
  },
  {
    slug: "crush-quiz",
    title: "Crush Quiz Challenge",
    tagline: "How well do your friends know your crush? Build the quiz. Send the link.",
    emoji: "😳",
    accent: "#0E7490",
    category: "group",
    time: "2 min",
    tags: ["crush", "quiz"],
    keywords: "crush quiz challenge friends questions",
  },
];

export const games: GameMeta[] = seed.map((game) => ({
  ...game,
  categoryLabel: labels[game.category],
}));

export function getGame(slug: string): GameMeta | undefined {
  return games.find((g) => g.slug === slug);
}

export type GameComponent = LazyExoticComponent<ComponentType>;

export const gameComponents: Record<string, GameComponent> = {
  love: lazy(() => import("@/games/Love")),
  "best-friend": lazy(() => import("@/games/BestFriend")),
  soulmate: lazy(() => import("@/games/Soulmate")),
  "secret-enemy": lazy(() => import("@/games/SecretEnemy")),
  "couple-future": lazy(() => import("@/games/CoupleFuture")),
  "personality-type": lazy(() => import("@/games/Personality")),
  aura: lazy(() => import("@/games/Aura")),
  character: lazy(() => import("@/games/Character")),
  brand: lazy(() => import("@/games/Brand")),
  lifestyle: lazy(() => import("@/games/Lifestyle")),
  roast: lazy(() => import("@/games/Roast")),
  "fake-news": lazy(() => import("@/games/FakeNews")),
  superpower: lazy(() => import("@/games/Superpower")),
  salary: lazy(() => import("@/games/Salary")),
  villain: lazy(() => import("@/games/Villain")),
  "who-knows-me": lazy(() => import("@/games/WhoKnowsMe")),
  "guess-my-age": lazy(() => import("@/games/GuessAge")),
  "this-or-that": lazy(() => import("@/games/ThisOrThat")),
  "rank-friends": lazy(() => import("@/games/RankFriends")),
  "crush-quiz": lazy(() => import("@/games/CrushQuiz")),
};
