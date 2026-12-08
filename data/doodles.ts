import model from "./doodle.json";
import { getProject } from "./projects";
import { projectScene, type Scene } from "./scenes";

export interface Doodle {
  name: string;
  /** "a burger" */
  a: string;
  /** The project it opens, if one fits. */
  project?: { slug: string; name: string; scene: Scene };
  /** SVG paths in a 100 by 100 box, drawn one after another. Only the ones on the buttons have them. */
  strokes: string[];
}

const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0`;
/** The ones on the buttons. */
const buttons: Record<string, [a: string, slug: string, ...strokes: string[]]> = {
  hamburger: ["a burger", "queueless", "M8 46C8 4 92 4 92 46Z", "M6 56Q17 68 28 56T50 56T72 56T94 56", "M8 68H92", "M10 76H90V80Q90 92 78 92H22Q10 92 10 80Z"],
  car: ["a car", "stintcast", "M18 68H5V50L22 46L34 27H66L80 46L95 50V68H82", circle(27, 70, 9), circle(73, 70, 9), "M36 68H64", "M28 46H76"],
  envelope: ["an envelope", "coverproof", "M5 20H95V80H5Z", "M5 20L50 56L95 20"],
  hand: ["a hand", "sign-it-back", "M30 95L28 70L8 50Q6 40 16 44L30 56L27 16Q32 8 37 16L41 46L44 8Q50 2 54 9L55 46L63 14Q69 8 73 16L68 50L80 32Q88 30 87 38L76 68L70 95Z"],
  star: ["a star", "aurora-odds", "M50 5L61 38H96L68 58L79 92L50 71L21 92L32 58L4 38H39Z"],
  house: ["a house", "heatprint", "M16 45V93H84V45", "M5 50L50 8L95 50", "M42 93V66H58V93"],
  clock: ["a clock", "hazardclock", circle(50, 50, 45), "M50 50V20", "M50 50L70 60"],
  bird: ["a bird", "flyway-risk", "M90 34L76 28C70 14 50 16 50 34C40 40 22 44 6 62L28 62C44 80 74 72 76 44L90 34", "M28 48C38 60 54 60 60 46", "M50 72V88M60 70V88"],
  sailboat: ["a boat", "carbonslip", "M8 70H92L76 90H24Z", "M50 70V8", "M54 12L88 62H54Z"],
  lightning: ["a lightning bolt", "demandfit", "M58 5L22 55H46L36 95L78 40H54L72 5Z"],
  microphone: ["a microphone", "craft", circle(50, 24, 20), "M34 38L44 95H56L66 38", "M36 12L62 40M64 12L38 40", "M50 55V65"],
  book: ["a book", "shelfread", "M50 25C38 14 18 14 6 18V80C18 76 38 76 50 87C62 76 82 76 94 80V18C82 14 62 14 50 25V87"],
};

/** Everything else people might draw, by the project it opens. */
const others: Record<string, string[]> = {
  queueless: ["pizza", "ice cream", "cake", "donut", "coffee cup", "apple", "cell phone"],
  stintcast: ["bicycle", "bus", "crown"],
  precedent: ["traffic light", "stop sign"],
  "aurora-odds": ["moon", "sun", "cloud", "snowman", "mountain", "rainbow"],
  heatprint: ["door", "campfire"],
  demandfit: ["light bulb"],
  "flyway-risk": ["duck", "airplane", "butterfly"],
  carbonslip: ["tree"],
  "student-performance-analysis": ["pencil"],
  shelfread: ["eyeglasses"],
  craft: ["laptop", "headphones"],
  "air-control": ["yoga", "helicopter"],
  "customer-churn-prediction": ["smiley face"],
  whosasking: ["fish", "key"],
  tallyfete: ["calculator"],
  figuretwin: ["camera", "eye"],
  coverproof: ["syringe", "heart"],
  algoguard: ["diamond", "snake"],
  tracewise: ["spider"],
  hazardclock: ["mushroom", "umbrella"],
};
const called: Record<string, string> = { sun: "the sun", moon: "the moon", yoga: "a person", eyeglasses: "a pair of glasses", headphones: "a pair of headphones", "cell phone": "a phone" };

/** What the doodle model knows, in its own order: the ones on the buttons come first. */
export const doodles: Doodle[] = model.classes.map((c) => {
  const [a, slug, ...strokes] = buttons[c] ?? [
    called[c] ?? `${/^[aeiou]/.test(c) ? "an" : "a"} ${c}`,
    Object.keys(others).find((k) => others[k].includes(c)),
  ];
  const p = slug ? getProject(slug) : undefined;
  const name = a.replace(/^(an?|the) (pair of )?/, "");
  return { name: name[0].toUpperCase() + name.slice(1), a, project: p && { slug: p.slug, name: p.name, scene: projectScene(p) }, strokes };
});
