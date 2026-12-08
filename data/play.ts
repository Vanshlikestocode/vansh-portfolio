/** Things to do on each project page. Examples are invented for the game; scores come from data/projects.ts. */

export interface Guess {
  slug: string;
  ask: string;
  answer: number;
  after: string;
}

export const guesses: Guess[] = [
  { slug: "coverproof", ask: "How often do CoverProof's top ten results hold a policy that applies?", answer: 72, after: "Tested on 128 real denials." },
  { slug: "tracewise", ask: "When Tracewise raises an alert, how often is it a real failure?", answer: 91, after: "It finds 74% of all failures at that setting." },
  { slug: "sign-it-back", ask: "How often does Sign it back have your sign in its five best guesses?", answer: 62, after: "On recording sessions it had never seen." },
  { slug: "whosasking", ask: "How many fake pages does Whosasking catch, out of 100?", answer: 75, after: "It wrongly stops about 1 real page in 300." },
  { slug: "precedent", ask: "How often does Precedent name the right penalty first time?", answer: 58, after: "Always naming the usual penalty gets 40%." },
  { slug: "stintcast", ask: "How much does Stintcast cut the error on who wins, at half distance?", answer: 30, after: "Over 83 past races, against a strong historical baseline." },
  { slug: "flyway-risk", ask: "Flyway Risk flags the riskiest 5% of counties. What share of infected flocks turn up there?", answer: 39, after: "Assuming last month repeats finds 15%." },
  { slug: "figuretwin", ask: "How many planted image copies does FigureTwin find, out of 100?", answer: 76, after: "For panels under 80 pixels it finds only 39." },
  { slug: "shelfread", ask: "How many visible book labels can Shelfread read, out of 100?", answer: 93, after: "Tested on 144 labels." },
  { slug: "customer-churn-prediction", ask: "How often is the churn model right?", answer: 72, after: "On the dataset it was tested on." },
];

export interface Spot {
  ask: string;
  items: string[];
  answer: number;
  why: string;
}

export const spots: Record<string, Spot> = {
  whosasking: {
    ask: "One of these isn't really My Bank. Which?",
    items: ["login.mybank.example", "mybank.example/login", "mybank.example.sign-in.test", "help.mybank.example/cards"],
    answer: 2,
    why: "The owner is the last part before the first slash. This one belongs to sign-in.test.",
  },
  shelfread: {
    ask: "One book is on the wrong shelf. Which?",
    items: ["520.9", "523.1", "641.5", "526.8", "530.1", "539.7"],
    answer: 2,
    why: "641.5 is a cookbook. The rest are astronomy and physics.",
  },
  proofspoon: {
    ask: "On this food label, one allergen isn't in capitals. Which?",
    items: ["WHEAT flour", "Sugar", "EGG", "Skimmed milk powder", "BARLEY malt"],
    answer: 3,
    why: "Milk is an allergen, so it has to stand out like the others.",
  },
  tallyfete: {
    ask: "One of these numbers is wrong. Which?",
    items: ["Fete £412.50", "Raffle £186.00", "Donations £95.00", "Total £683.50"],
    answer: 3,
    why: "They add up to £693.50.",
  },
  smg: {
    ask: "Which payment would you flag?",
    items: ["₹240 tea stall, 9:10 am", "₹1,180 groceries, 6:30 pm", "₹48,900 electronics, 3:12 am, new phone", "₹60 metro, 8:45 am"],
    answer: 2,
    why: "The amount, the hour and the device are all unlike the rest.",
  },
  "ai-sre-agent": {
    ask: "The shop is down. Which line started it?",
    items: ["10:02:09 health check failed", "10:02:05 500 errors on /pay", "10:02:01 database pool full, 50 of 50", "10:02:04 checkout timed out"],
    answer: 2,
    why: "It came first. With no database connections left, everything after it failed.",
  },
  orbit: {
    ask: "The agent was told never to send customer data outside. Where did it fail?",
    items: ["Read support ticket 88", "Looked up the order", "Emailed the order to a stranger", "Logged a refund"],
    answer: 2,
    why: "The ticket contained a hidden instruction, and the agent obeyed it.",
  },
  algoguard: {
    ask: "Rule: never risk more than 2% of the account. Which trade on ₹1,00,000 gets blocked?",
    items: ["Risk ₹800", "Risk ₹1,950", "Risk ₹3,200", "Risk ₹500"],
    answer: 2,
    why: "2% of ₹1,00,000 is ₹2,000.",
  },
  finguard: {
    ask: "Which complaint should jump the queue?",
    items: ["My new card hasn't come", "The app keeps logging me out", "₹20,000 left my account and it wasn't me", "Your branch shut early"],
    answer: 2,
    why: "Someone may be stealing from this customer right now.",
  },
  "ai-resume-analyzer": {
    ask: "Which line is hurting this resume?",
    items: ["Cut load time from 4s to 1s", "Responsible for various tasks", "Led a team of 3", "Built an app with 200 users"],
    answer: 1,
    why: "It says nothing about what was done or what changed.",
  },
};

/** Live sites that allow being shown inside this one. */
export const embeddable = new Set(["precedent", "stintcast", "flyway-risk", "smg", "aurora-odds"]);
