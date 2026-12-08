/**
 * Every project on the site is described here. Add a project by appending an
 * object to `projects`; the work index, filters, stack graph, sitemap and
 * project pages all read from this list.
 *
 * Rules this file follows: no invented metrics, users or links. Numbers in
 * `metrics` are either facts about the product (e.g. menu size) or results
 * reported by the project itself, with a `disclaimer` where context matters.
 */

export type ProjectStatus = "live" | "built" | "in-progress" | "experiment";

export type FilterKey = "all" | "ai-ml" | "full-stack" | "data" | "mobile" | "experiments";

export type PreviewKind =
  | "queueless"
  | "smg"
  | "sre"
  | "resume"
  | "trip"
  | "churn"
  | "student"
  | "sales"
  | "portfolio"
  | "orbit"
  | "craft"
  | "aircontrol"
  | "algoguard"
  | "finguard";

export type FeatureState = "done" | "building" | "planned";

export interface Feature {
  label: string;
  state: FeatureState;
}

export interface Metric {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export interface ArchNode {
  label: string;
  detail: string;
  planned?: boolean;
}

export interface Project {
  slug: string;
  name: string;
  subtitle: string;
  /** Short display category, e.g. "AI / NLP". */
  category: string;
  filters: Exclude<FilterKey, "all">[];
  status: ProjectStatus;
  /** Flagship projects get a full showcase panel above the index. */
  flagship?: boolean;
  period?: string;
  /** Project identity colour, used for glows and previews. */
  accent: string;
  summary: string;
  description: string;
  problem: string;
  solution: string;
  features: Feature[];
  technologies: string[];
  details: string[];
  metrics?: Metric[];
  disclaimer?: string;
  architecture?: ArchNode[];
  links: {
    github?: string;
    demo?: string;
    extra?: { label: string; href: string }[];
  };
  /** Animated preview. Leave out when none exists: cards and pages fall back to the accent glow. */
  preview?: PreviewKind;
  /** Screenshot in /public, for projects without an animated preview. */
  image?: string;
}

const done = (...labels: string[]): Feature[] => labels.map((label) => ({ label, state: "done" }));

const entries: Project[] = [
  {
    slug: "queueless",
    name: "QueueLess",
    subtitle: "Order ahead at the college canteen",
    category: "Mobile · Full Stack",
    filters: ["mobile", "full-stack"],
    status: "live",
    flagship: true,
    period: "2026",
    accent: "#ff6b35",
    summary: "Order from the classroom, pick a time and collect your food when it's ready. One app for students, counter staff and the canteen admin.",
    description:
      "QueueLess is the pre-ordering app for the MPSTME canteen. Students order ahead for a pickup time and follow the order live; the same app becomes the kitchen screen for counter staff and the till and menu manager for the canteen admin, with a TV board by the counter showing which numbers are ready. Every role boundary is enforced by the database, not by hiding buttons.",
    problem: "When a break starts, the whole college gets to the canteen at once. There's one line to pay and another to collect, and the kitchen only finds out what people want when they're already standing there.",
    solution: "Students order ahead from a Flutter app, and the kitchen sees it straight away. The server checks every price and every step, so nobody can cheat from their phone. A QR code that keeps changing replaces the paper token, and a TV by the counter shows which orders are ready.",
    features: [
      { label: "Full canteen menu with photos, search, and no-egg and Jain filters", state: "done" },
      { label: "Pickup times that show how busy the counter will be", state: "done" },
      { label: "Wait estimate on every dish, modelled per kitchen station", state: "done" },
      { label: "Live order status with a chime when the food is ready", state: "done" },
      { label: "Pickup pass whose QR code changes every 30 seconds", state: "done" },
      { label: "60-second window to change or cancel, enforced on the server clock", state: "done" },
      { label: "Counter screens, large-type kitchen display and pass scanner", state: "done" },
      { label: "Admin as cashier: one-tap “payment received”, menu, stock, offers and hours", state: "done" },
      { label: "Sales report for today, the last 7 days or the last 30", state: "done" },
      { label: "TV order board on its own read-only login, numbers only", state: "done" },
      { label: "Together: a group chat where friends plan one order", state: "done" },
      { label: "Counter screens in English, Hindi and Marathi", state: "done" },
    ],
    technologies: [
      "Flutter",
      "Dart",
      "Firebase",
      "Firestore",
      "Firebase Auth",
      "Cloud Functions",
      "GitHub Actions",
    ],
    details: [
      "The security rules are the real boundary: 1,550 lines that re-price every order from the menu, refuse a total that does not match and let only the cashier mark an order paid.",
      "610 automated attack checks try to cheat those rules (a lowered price, a student marking an order paid, reading someone else's order, joining a chat without its code) and every one is refused.",
      "After the first security audit the fixed rules were attacked a second time. Nine attacks got through; eight are closed, each with a check that catches it if it returns, and the last, minor one is documented.",
      "The pickup QR holds a code derived from the order's secret key and the time. It changes every 30 seconds and expires a minute after its first scan, so a screenshot is useless.",
      "Daily order numbers come from a per-day counter advanced inside the same Firestore transaction that creates the order, so two students never share a pickup code.",
      "Wait times model a real kitchen: every dish belongs to a station, batches overlap, and an order takes as long as its slowest station with the queue ahead counted in.",
      "594 app tests walk full student, counter and admin journeys at four screen sizes, in light and dark mode and at a larger text size, including a busy day of 220 orders. Any layout that overflows fails the build.",
      "Built by two: I built the backend, a classmate built the front end. The first version was a Next.js web app with Supabase auth, before the Flutter rebuild.",
    ],
    metrics: [
      { value: 284, label: "dishes on the canteen menu" },
      { value: 594, label: "automated app tests" },
      { value: 610, label: "attack checks on the database rules" },
    ],
    architecture: [
      { label: "Roles", detail: "Student · counter · admin · TV board" },
      { label: "App", detail: "Flutter · Provider · repositories" },
      { label: "Auth", detail: "Firebase Auth · App Check" },
      { label: "Rules", detail: "1,550 lines · server-side checks" },
      { label: "Database", detail: "Cloud Firestore" },
    ],
    links: {
      demo: "https://queueless-1be80.web.app",
      extra: [{ label: "Showcase", href: "https://github.com/Vanshlikestocode/queueless-showcase" }],
    },
    preview: "queueless",
  },
  {
    slug: "coverproof",
    name: "CoverProof",
    subtitle: "Writes appeals for denied Medicare claims",
    category: "AI / NLP · HealthTech",
    filters: ["ai-ml", "full-stack"],
    status: "live",
    period: "Dec 2026",
    accent: "#5fd0b4",
    summary: "Describe a denied Medicare claim and it writes the appeal letter. Each sentence links to the policy it came from, and anything it can't support gets crossed out.",
    description:
      "CoverProof helps billers answer denied Medicare claims. It finds the coverage policy that applies, drafts the appeal and checks each sentence against the text it cites. A second tool checks CPAP and home-oxygen orders before they are billed, entirely in the browser.",
    problem: "To appeal a denied claim you have to quote the right rule, and there are more than a thousand policies that all look alike. A chatbot is faster, but it makes up numbers.",
    solution: "It searches every Medicare policy, a language model running locally writes a draft, and a separate checker goes through it sentence by sentence. The numbers, codes and wording all have to match the policy or the sentence goes.",
    features: done(
      "Appeal letters with a citation on every sentence",
      "Citation check that shows why a sentence was struck out",
      "Pre-bill check for CPAP and home oxygen, with the policy quoted",
      "Identifier redaction on every free-text field",
      "Search comparison: keyword, embeddings and hybrid side by side",
      "Accounts, case pipeline and rate limits",
    ),
    technologies: ["Python", "FastAPI", "ONNX", "Ollama", "SQLAlchemy", "Next.js", "TypeScript", "Docker"],
    details: [
      "Search combines BM25 and bge-small embeddings by reciprocal rank fusion, then reranks with a MiniLM cross-encoder. Both transformers run as int8 ONNX, with no GPU and no paid API.",
      "A sentence survives only if every number and code in it appears in a cited source, negations agree, and at least 90% of its content words are in the cited text.",
      "On 128 denials labelled by CMS's own code links, the shipped search found a relevant policy in its top ten 72% of the time. Plain hybrid search did better at rank one, and the site shows both.",
    ],
    metrics: [
      { value: 1195, label: "Medicare policies indexed" },
      { value: 14442, label: "citable passages" },
      { value: 72, prefix: "~", suffix: "%", label: "top-10 search recall" },
    ],
    architecture: [
      { label: "Case", detail: "Redact identifiers" },
      { label: "Search", detail: "BM25 · embeddings · rerank" },
      { label: "Draft", detail: "Local LLM · cited sentences" },
      { label: "Check", detail: "Rule-based gates · one repair" },
      { label: "Letter", detail: "Numbered references" },
    ],
    links: { github: "https://github.com/Vanshlikestocode/coverproof", demo: "https://coverproof.vercel.app" },
    image: "/work/coverproof.png",
  },
  {
    slug: "tracewise",
    name: "Tracewise",
    subtitle: "Finds failures in server logs",
    category: "Machine Learning · Infrastructure",
    filters: ["ai-ml", "full-stack"],
    status: "live",
    period: "Nov 2026",
    accent: "#e9a15b",
    summary: "It learns what a normal session looks like in your server logs, then shows you the ones that went wrong.",
    description:
      "Tracewise finds failures that never print an error: events in the wrong order, a step that runs twice, a session that just stops. It groups them into incidents, replays the session that broke and explains which step was unexpected.",
    problem: "Engineers usually search logs for the word \"error\", but plenty of failures never print one. Tools that can find them want your logs sent to the cloud.",
    solution: "Two models learn the normal order of events and score every session against it. It all runs on your own machine, and it writes a short summary of what broke and checks that against the log.",
    features: done(
      "Upload any plain-text log or run a real HDFS sample",
      "Incidents grouped by what broke, with severity and session replay",
      "Incident briefs checked against the evidence, with a rule-based fallback",
      "Secrets, emails and IP addresses masked before parsing",
      "Real-or-false-alarm verdicts that measure triage precision",
      "Accounts with per-owner data isolation",
    ),
    technologies: ["Python", "PyTorch", "NumPy", "scikit-learn", "FastAPI", "PostgreSQL", "Next.js", "TypeScript", "Docker"],
    details: [
      "Trained only on normal sessions, so it needs no labels. An explicit end-of-session token lifted the LSTM's AUC-PR from 0.75 to 0.89, because stopping early became as surprising as doing something odd.",
      "The model trains in PyTorch and serves through a NumPy forward pass that matches it to within 6e-6, so the API fits a serverless function.",
      "The combined detector comes within 0.008 AUC-PR of a supervised model that saw the labels. On F1 at one fixed threshold, plain PCA still edges ahead (0.844 against 0.816).",
    ],
    metrics: [
      { value: 0.922, decimals: 3, label: "AUC-PR on the test set" },
      { value: 230025, label: "unseen sessions tested" },
      { value: 91, suffix: "%", label: "precision at the alert threshold" },
    ],
    disclaimer: "Measured on the public HDFS_v1 log dataset with a chronological split. Recall at the same threshold is 74%.",
    architecture: [
      { label: "Logs", detail: "Upload · mask secrets" },
      { label: "Parse", detail: "Drain templates" },
      { label: "Score", detail: "LSTM · PCA · conformal" },
      { label: "Incidents", detail: "Group · severity" },
      { label: "Brief", detail: "Checked summary" },
    ],
    links: { github: "https://github.com/Vanshlikestocode/tracewise", demo: "https://tracewise-umber.vercel.app" },
    image: "/work/tracewise.png",
  },
  {
    slug: "stintcast",
    name: "Stintcast",
    subtitle: "Formula 1 race forecasts",
    category: "Simulation · Data",
    filters: ["data", "full-stack"],
    status: "live",
    period: "Dec 2026",
    accent: "#ff5a5f",
    summary: "Pick any lap of a Formula 1 race and it plays out the rest thousands of times to show who can still win.",
    description:
      "Stintcast simulates pit stops, safety cars, crashes, rain, tyre wear and traffic to give each driver's chance of winning, reaching the podium or scoring. You can ask what happens if a safety car comes out now. It forecasts qualifying and the next race too.",
    problem: "F1 teams run simulations like this in private. Fans get one number on the TV graphic and can't tell whether it was any good.",
    solution: "A simulator that covers pit stops, safety cars, crashes, rain and tyre wear, mixed with how each grid position has done in the past. I re-ran every past race with only what was known at the time, and all the results are on the site.",
    features: done(
      "Live chances on any lap, with what-if answers",
      "Qualifying and race forecasts for the next round",
      "Scorecard with calibration and the biggest misses",
      "Your own timing CSV, simulated in the browser",
      "Stream overlay for sim-racing leagues",
    ),
    technologies: ["Python", "TypeScript", "Next.js", "ECharts"],
    details: [
      "Across 83 races, the error on the winner at half distance was 30% lower than a strong historical baseline. From the grid the gain is 7%.",
      "The simulation alone loses to history on picking the winner. Only the two combined beat it at every stage.",
      "The Abu Dhabi 2026 forecast was published before the race and missed: Verstappen won as the fourth pick, at 11%.",
    ],
    metrics: [
      { value: 83, label: "past races scored" },
      { value: 30, suffix: "%", label: "lower winner error at half distance" },
    ],
    links: { github: "https://github.com/Vanshlikestocode/stintcast", demo: "https://stintcast.vercel.app" },
    image: "/work/stintcast.jpg",
  },
  {
    slug: "aurora-odds",
    name: "Aurora Odds",
    subtitle: "Will you see the northern lights tonight?",
    category: "Machine Learning · Space Weather",
    filters: ["ai-ml", "data"],
    status: "live",
    period: "Dec 2026",
    accent: "#63e6a5",
    summary: "Your chances of seeing the northern lights from any town, for each of the next twelve hours.",
    description:
      "Aurora Odds gives the chance of seeing the aurora in each of the next twelve hours: whether it reaches your sky, whether it is dark and whether it is clear. A globe shows the live oval, clearer spots nearby and replays of the 2024 superstorms.",
    problem: "People drive for hours to see the aurora based on scores that aren't real probabilities and that nobody checks afterwards.",
    solution: "Small neural networks read live solar wind data and predict how strong the aurora will be. That's combined with NOAA's forecast, cloud cover and darkness at your spot.",
    features: done(
      "Twelve-hour forecast for any town",
      "Globe with the live oval and clearer skies within 150 km",
      "What-if slider and 2024 storm replays",
      "Public scorecard and calendar export",
    ),
    technologies: ["Python", "NumPy", "Pandas", "Next.js", "TypeScript", "ECharts"],
    details: [
      "Re-forecast every hour since 2015 using only earlier years: it beat every baseline on geomagnetic activity at every threshold and horizon tested.",
      "Storm forecasts had about 20% lower error than a climatology baseline. When it said about 85%, it happened 90% of the time.",
      "On real sightings it wins one hour ahead but loses four to seven hours ahead, because the solar wind only reveals a storm within the hour.",
    ],
    metrics: [
      { value: 104262, label: "hours re-forecast" },
      { value: 7222, label: "sighting reports scored" },
    ],
    links: { github: "https://github.com/Vanshlikestocode/aurora-odds", demo: "https://aurora-odds.vercel.app" },
    image: "/work/aurora-odds.jpg",
  },
  {
    slug: "sign-it-back",
    name: "Sign it back",
    subtitle: "Practise Indian Sign Language",
    category: "Computer Vision · Education",
    filters: ["ai-ml", "full-stack"],
    status: "live",
    period: "Dec 2026",
    accent: "#ff9f80",
    summary: "Copy a sign in front of your webcam and it tells you what to change: your handshape, where your hand is, how it moves or which way your palm faces.",
    description:
      "Sign it back helps people keep up the Indian Sign Language they learnt in a workshop. It tracks your hands in the browser, compares each part of the sign with a reference and points at the part to fix. Trainers can record their own signs for a group.",
    problem: "Sign language workshops at work are short. People forget the signs in between, and there's nobody around to check them.",
    solution: "It tracks your hands in the browser, lines your attempt up with a recording of the sign and rates each part separately. You can also do it the other way round: make a sign and get the closest words. The video never leaves your device.",
    features: done(
      "262 words from the INCLUDE dataset",
      "Feedback on handshape, location, movement and palm",
      "Trainer mode for recording a group's own signs",
      "Reverse dictionary: sign at the camera, get the closest words",
    ),
    technologies: ["Python", "PyTorch", "MediaPipe", "NumPy", "Next.js", "TypeScript"],
    details: [
      "SignNet is a three-layer temporal CNN with 0.6 million weights, ported to the browser by hand and checked number for number against Python.",
      "The dataset's usual split gives 96% accuracy, because the same people appear in training and test. On whole recording sessions it never saw, it gets 47% right first time and 62% in five guesses.",
      "Feedback on location, movement and palm separates right from wrong attempts well; handshape only weakly.",
    ],
    metrics: [
      { value: 262, label: "words to practise" },
      { value: 62, prefix: "~", suffix: "%", label: "top-5 on unseen sessions" },
    ],
    architecture: [
      { label: "Camera", detail: "On the device" },
      { label: "Landmarks", detail: "MediaPipe" },
      { label: "Align", detail: "Dynamic time warping" },
      { label: "Feedback", detail: "Four parts of a sign" },
    ],
    links: { github: "https://github.com/Vanshlikestocode/isl-coach", demo: "https://isl-coach.vercel.app" },
    image: "/work/isl-coach.jpg",
  },
  {
    slug: "whosasking",
    name: "Whosasking",
    subtitle: "A Chrome extension that spots fake pages before you type",
    category: "Machine Learning · Security",
    filters: ["ai-ml", "full-stack"],
    status: "built",
    period: "Dec 2026",
    accent: "#f2d14b",
    summary:
      "Checks a page before you type a password, card or code into it, and steps in if the page isn't who it says it is.",
    description:
      "Whosasking is a browser extension against phishing. It looks at the page you are on, works out who it claims to be and warns you before you hand anything over. It runs on your own computer and never reads what you type.",
    problem: "Fake login pages look just like the real ones, and blocklists only add a page after someone has fallen for it.",
    solution: "A Chrome extension with a small model that runs on your computer. It stays quiet until a page asks for something sensitive.",
    features: done(
      "Warning before you enter a password, card or code",
      "Everything checked on your own computer",
      "Published results, including what it misses",
      "Browser tests for the site and the extension",
    ),
    technologies: ["TypeScript", "Python", "Next.js", "Chrome Extension"],
    details: [
      "Tested once on pages it had never seen: 4,481 fake pages that asked for something and 5,073 real ones.",
      "It missed three of the pass marks set before testing, and the site says so. A quiet page is not proof that it is safe.",
    ],
    metrics: [
      { value: 75, suffix: "%", label: "of fake pages caught" },
      { value: 0.34, decimals: 2, suffix: "%", label: "of real pages wrongly stopped" },
      { value: 9554, label: "unseen pages tested" },
    ],
    links: { github: "https://github.com/Vanshlikestocode/whosasking", demo: "https://whosasking.vercel.app" },
    image: "/work/whosasking.jpg",
  },
  {
    slug: "precedent",
    name: "Precedent",
    subtitle: "What did the Formula 1 stewards do last time?",
    category: "AI / NLP · Data",
    filters: ["ai-ml", "data"],
    status: "live",
    period: "Dec 2026",
    accent: "#c5d86d",
    summary: "Describe a racing incident and see what the stewards decided in similar cases, plus the most likely penalty.",
    description:
      "Precedent reads the FIA's published stewards' decisions and puts them side by side. Describe an incident or pick one from the weekend: it finds similar cases, links each document and predicts the penalty from them.",
    problem: "People argue about inconsistent penalties every race weekend, but the past decisions are only published as separate PDFs.",
    solution: "I turned the FIA's PDFs into a searchable set of incidents. It finds the closest ones and predicts the penalty from them, all in your browser.",
    features: done(
      "Search by description, with a link to every FIA document",
      "Penalty prediction with a probability",
      "Circuit map that pins each decision to its turn",
      "Live exam: predictions made before the verdict is out",
    ),
    technologies: ["Python", "scikit-learn", "TF-IDF", "Next.js", "TypeScript", "ECharts"],
    details: [
      "Each 2025–26 season was predicted by an engine trained only on earlier seasons: 58% right first time on judgement calls, against 40% for always naming the usual penalty.",
      "It struggles where the written facts don't say how dangerous a move was, such as erratic driving.",
      "The browser version is a port of the Python engine, held to the same answers by a parity test.",
    ],
    metrics: [
      { value: 58, suffix: "%", label: "right first time" },
      { value: 75, suffix: "%", label: "right in two guesses" },
      { value: 401, label: "held-out incidents" },
    ],
    links: { github: "https://github.com/Vanshlikestocode/steward-precedents", demo: "https://steward-precedents.vercel.app" },
    image: "/work/steward-precedents.jpg",
  },
  {
    slug: "flyway-risk",
    name: "Flyway Risk",
    subtitle: "Where bird flu is likely to turn up next",
    category: "Machine Learning · Public Health",
    filters: ["ai-ml", "data"],
    status: "live",
    period: "Dec 2026",
    accent: "#7cc4ff",
    summary: "The chance of bird flu turning up in each US county over the next four weeks.",
    description:
      "Flyway Risk estimates, for every US county, the chance that bird flu is confirmed in the next four weeks, and says why in plain words. A map draws the migration flyways and replays the last twelve weeks.",
    problem: "Public maps show where bird flu has already been. Farmers and vets want to know where it might go next.",
    solution: "Four models mixed together, with the mix chosen only from weeks where the outcome was already known.",
    features: done("Weekly chance for every US county", "Plain-language reasons behind each number", "Flyway map with a twelve-week replay", "Season-by-season scorecard"),
    technologies: ["Python", "scikit-learn", "Pandas", "Next.js", "TypeScript", "ECharts"],
    details: [
      "Backtested every Monday from January 2023 to October 2026 across 3,142 counties.",
      "Its riskiest 5% of counties held 39% of later poultry detections, against 15% for assuming last month repeats.",
      "It is overconfident at the top: forecasts averaging 55% came true 20% of the time, and the site says so. Over the whole period its Brier score for poultry is 2.6% worse than that simple baseline, because of the first season.",
    ],
    metrics: [
      { value: 3142, label: "US counties" },
      { value: 200, label: "weeks backtested" },
      { value: 39, suffix: "%", label: "of flock detections in the top 5%" },
    ],
    disclaimer: "A risk-awareness tool. It is not official guidance, and a forecast is never a confirmed case.",
    links: { github: "https://github.com/Vanshlikestocode/flyway-risk", demo: "https://flyway-risk.vercel.app" },
    image: "/work/flyway-risk.jpg",
  },
  {
    slug: "figuretwin",
    name: "FigureTwin",
    subtitle: "Finds look-alike panels in research figures",
    category: "Computer Vision · Research",
    filters: ["ai-ml"],
    status: "live",
    period: "Dec 2026",
    accent: "#d6a2ff",
    summary: "Checks your own paper's figures for panels that were reused, turned, flipped or resized, before you submit.",
    description: "FigureTwin reads a paper's figures, splits them into panels and shows pairs that look alike. It leaves the judgement to the author, and nothing leaves the device.",
    problem: "Reusing the same image twice can get a paper retracted, and an honest mix-up is hard to spot by eye.",
    solution: "A browser tool that splits figures, matches panels through rotation, flips, scaling and overlap, and lays the likely pairs side by side.",
    features: done("PDF and image figures", "Matches through rotation, flips, resizing and overlap", "Runs entirely on the device", "Every test result published"),
    technologies: ["TypeScript", "Next.js", "Three.js", "PDF.js"],
    details: [
      "777 copies were planted in figures from 50 open-access papers kept out of training, and the test was run once.",
      "Panels under 80 pixels are the weak spot: it catches 39% of those.",
    ],
    metrics: [
      { value: 76, suffix: "%", label: "of planted copies found" },
      { value: 777, label: "copies in the test" },
    ],
    links: { github: "https://github.com/Vanshlikestocode/figuretwin", demo: "https://figuretwin.vercel.app" },
    image: "/work/figuretwin.jpg",
  },
  {
    slug: "shelfread",
    name: "Shelfread",
    subtitle: "Finds misplaced library books from a photo",
    category: "Computer Vision · Libraries",
    filters: ["ai-ml"],
    status: "live",
    period: "Dec 2026",
    accent: "#e0b074",
    summary: "Photograph a library shelf and see which books are out of call-number order. Works offline, on the phone.",
    description: "Shelfread reads the spine labels in a shelf photo, works out the right order and marks the books that are out of place. It understands Library of Congress, NLM and Dewey numbers.",
    problem: "A library book on the wrong shelf is basically lost, and checking shelves by eye takes ages.",
    solution: "Text recognition through ONNX Runtime in the browser, with call-number parsing on top. Photos are never uploaded.",
    features: done("Library of Congress, NLM and Dewey labels", "Works offline after the first visit", "Photos stay on the phone", "Says when a label can't be read"),
    technologies: ["TypeScript", "ONNX", "Next.js", "Three.js"],
    details: [
      "Tested on ten shelf photos it had not been tuned on: 134 of 144 fully visible labels read correctly.",
      "Labels cut off by a narrow spine are the weak point, and about one in eight “move this” flags was wrong.",
    ],
    metrics: [
      { value: 93, suffix: "%", label: "of visible labels read" },
      { value: 144, label: "labels in the test" },
    ],
    links: { github: "https://github.com/Vanshlikestocode/shelfread", demo: "https://shelfread.vercel.app" },
    image: "/work/shelfread.jpg",
  },
  {
    slug: "heatprint",
    name: "Heatprint",
    subtitle: "Checks a heat pump quote against your gas use",
    category: "Data · Energy",
    filters: ["data", "full-stack"],
    status: "live",
    period: "Dec 2026",
    accent: "#ff8a4c",
    summary: "Works out a UK home's real heat loss from the gas it burns and compares it with the installer's quote.",
    description: "Upload gas readings and Heatprint matches them to local weather, takes out cooking and hot water, and gives the heating power the home needs on a cold day, as a range. Add the quote PDF to see the two side by side.",
    problem: "A heat pump that's too big wastes money and one that's too small leaves you cold. Most people can't tell which one they've been quoted.",
    solution: "A heat-loss model fitted to gas use and weather-station data, scored on real homes with professionally tested heat loss.",
    features: done("Gas CSV or typed meter readings", "Heat need given as an honest range", "Quote PDF read in the browser", "Questions to ask the installer"),
    technologies: ["TypeScript", "Python", "Next.js", "Three.js", "PDF.js"],
    details: [
      "Scored on 15 real homes not used for tuning: the range held the tested figure in 10 of the 13 homes where it gave one, and the 3 misses read too high.",
      "A careful survey of the same homes came closer, so it is a second opinion and not a design.",
    ],
    links: { github: "https://github.com/Vanshlikestocode/heatprint", demo: "https://heatprint.vercel.app" },
    image: "/work/heatprint.jpg",
  },
  {
    slug: "proofspoon",
    name: "Proofspoon",
    subtitle: "Catches food label mistakes before printing",
    category: "Full Stack · Food Safety",
    filters: ["full-stack"],
    status: "live",
    period: "Dec 2026",
    accent: "#ffd27a",
    summary: "Drop in a UK food label as a PDF and see likely mistakes pinned to the spot, each with its rule.",
    description: "Proofspoon checks label artwork for allergens, required information, type height, dates and nutrition arithmetic. The PDF is read in the browser, and it never declares a label fine.",
    problem: "A missed allergen can hurt someone, and small producers check their labels by eye.",
    solution: "PDFium and Tesseract compiled to WebAssembly read the artwork, and a rules engine tied to its sources checks it.",
    features: done("Allergen and emphasis checks", "Type height measured in millimetres", "Nutrition table order, units and arithmetic", "Every rule linked to its source"),
    technologies: ["TypeScript", "Next.js", "PDFium", "Tesseract", "Three.js"],
    details: [
      "In its last blind test it missed 1 of 78 allergen faults on made-up labels. The test before that, 13 of 76.",
      "Results are only ever “problems found”, “couldn't check” or “nothing found by these checks”.",
    ],
    links: { github: "https://github.com/Vanshlikestocode/proofspoon", demo: "https://proofspoon.vercel.app" },
    image: "/work/proofspoon.jpg",
  },
  {
    slug: "hazardclock",
    name: "Hazardclock",
    subtitle: "Awaab's Law deadlines for small landlords",
    category: "Full Stack · Housing",
    filters: ["full-stack"],
    status: "live",
    period: "Dec 2026",
    accent: "#f4c95d",
    summary: "Shows which home's legal repair deadline runs out next, the rule behind it and the evidence for what was done.",
    description: "Hazardclock helps small social landlords in England meet the repair deadlines in Awaab's Law. A 3D block of flats lights each window by its most urgent deadline, beside a working list.",
    problem: "The law sets overlapping deadlines, from 24 hours to 12 weeks, and small landlords track them in spreadsheets.",
    solution: "An event log in the browser's own storage, with cases and deadlines worked out by pure functions. Each entry is sealed to the one before, so outside edits show up.",
    features: done("Deadline board with a 3D block of flats", "Suggested urgency that a person confirms", "Tamper-evident audit trail", "CSV import and printable evidence pack"),
    technologies: ["TypeScript", "Next.js", "Three.js", "IndexedDB"],
    details: [
      "The urgency suggestion missed 2 of 17 emergencies in government examples and 10 of 60 in a harder set, which is why a person always confirms.",
      "No server and no accounts: every date is worked out in UK time, whatever the device says.",
    ],
    links: { github: "https://github.com/Vanshlikestocode/hazardclock", demo: "https://hazardclock.vercel.app" },
    image: "/work/hazardclock.jpg",
  },
  {
    slug: "demandfit",
    name: "Demandfit",
    subtitle: "The cheapest electricity contract for a factory",
    category: "Data · Energy",
    filters: ["data", "full-stack"],
    status: "live",
    period: "Dec 2026",
    accent: "#8fd14f",
    summary: "Re-prices a year of MSEDCL bills at every contract demand and finds the cheapest for a Maharashtra factory.",
    description: "Demandfit takes twelve electricity bills, re-prices the year under the current tariff at every contract demand, and shows the saving after fees. It says “don't change” when that is right.",
    problem: "Factories pay to reserve power in advance. Reserve too much and the money is wasted. Reserve too little and they're charged penalties.",
    solution: "The published tariff order written as code and checked against real bills, with sensitivity to rising or falling demand.",
    features: done("Twelve bills typed in or imported as CSV", "Saving after fees", "What-if for rising or falling demand", "Bills never leave the browser"),
    technologies: ["TypeScript", "Next.js"],
    details: [
      "Bill arithmetic is checked against six real bills MSEDCL publishes.",
      "It covers high-tension industry (HT-I A) without rooftop solar, open access or captive power.",
    ],
    links: { github: "https://github.com/Vanshlikestocode/demandfit", demo: "https://demandfit.vercel.app" },
    image: "/work/demandfit.jpg",
  },
  {
    slug: "carbonslip",
    name: "Carbonslip",
    subtitle: "EU carbon border costs for Indian exporters",
    category: "Data · Climate",
    filters: ["data", "full-stack"],
    status: "live",
    period: "Dec 2026",
    accent: "#74c69d",
    summary: "Tells a small Indian fastener exporter whether paying for a carbon verifier is worth it for their EU buyer.",
    description: "Carbonslip compares a plant's real emissions with the EU's default values and prices the gap. It produces an Excel pack with live formulas and an evidence checklist for a verifier.",
    problem: "The EU's carbon border rules charge high default values unless a plant proves its own, and verification costs money up front.",
    solution: "The Commission's calculation written as code, with every default value and benchmark compared with the Official Journal.",
    features: done("Default against actual for each product code", "Excel pack with live formulas", "Evidence checklist and gaps", "Figures stay in the browser"),
    technologies: ["TypeScript", "Next.js", "Excel"],
    details: ["Reproduces the Commission's own worked example for screws and nuts.", "The result is an estimate for a decision, and is not for a CBAM declaration."],
    links: { github: "https://github.com/Vanshlikestocode/carbonslip", demo: "https://carbonslip.vercel.app" },
    image: "/work/carbonslip.jpg",
  },
  {
    slug: "tallyfete",
    name: "Tallyfete",
    subtitle: "Checks small charities' draft accounts",
    category: "Full Stack · FinTech",
    filters: ["full-stack", "data"],
    status: "live",
    period: "Dec 2026",
    accent: "#f7a6b8",
    summary: "Open a charity's draft accounts and get a list of what's missing and what doesn't add up, with page and rule.",
    description: "Tallyfete helps independent examiners of small charities in England and Wales. It reads the PDF in the browser, rebuilds the tables, checks the sums and looks for what the rules ask for.",
    problem: "Volunteers examine small charities' accounts by hand, adding up columns and checking a long list of requirements.",
    solution: "A reader that turns PDF text into lines and cells, works out the columns from the arithmetic itself, then runs sourced checks.",
    features: done("Sums checked across every statement", "Missing items, with the page and the rule", "Files never uploaded", "Published accuracy page"),
    technologies: ["TypeScript", "Next.js", "PDF.js"],
    details: ["Columns are inferred from the arithmetic, because PDF tables carry no structure.", "Accuracy is measured on invented accounts held back from development."],
    links: { github: "https://github.com/Vanshlikestocode/tallyfete", demo: "https://tallyfete.vercel.app" },
    image: "/work/tallyfete.jpg",
  },
  {
    slug: "smg",
    name: "SMG",
    subtitle: "Card fraud detection",
    category: "AI / ML · FinTech",
    filters: ["ai-ml", "full-stack"],
    status: "live",
    flagship: true,
    period: "Jun 2026",
    accent: "#3ddc97",
    summary: "Checks card transactions and gives each one a probability of being fraud.",
    description:
      "SMG is a machine-learning platform for flagging potentially fraudulent card transactions. A logistic-regression model trained with scikit-learn is saved as model.pkl and served by a FastAPI service that returns a prediction and a fraud probability for every transaction.",
    problem: "Very few card payments are fraud, but each one that gets through is expensive. You need something that can check every payment quickly and say how sure it is.",
    solution: "I explored the data and trained the model in Python, put it behind a FastAPI service and built a Next.js site on top.",
    features: [
      { label: "Logistic-regression classifier (scikit-learn)", state: "done" },
      { label: "POST /predict returns prediction + fraud probability", state: "done" },
      { label: "Pydantic schema for 30 transaction features", state: "done" },
      { label: "API-key header auth and CORS allow-list", state: "done" },
      { label: "Render deployment blueprint (render.yaml)", state: "done" },
      { label: "Next.js + Framer Motion interface on Vercel", state: "done" },
    ],
    technologies: [
      "Python",
      "scikit-learn",
      "Pandas",
      "FastAPI",
      "Uvicorn",
      "Pydantic",
      "Render",
      "Next.js",
      "TypeScript",
      "Vercel",
    ],
    details: [
      "The model is exposed through a FastAPI POST /predict endpoint that returns the class, a human-readable label and the fraud probability rounded to four decimals.",
      "Each request is validated against a Pydantic model of 30 numeric features: Time, the anonymised components V1–V28 and Amount.",
      "Requests must carry an x-api-key header that matches a server-side secret; CORS is restricted to an allow-list of origins.",
      "The trained model is serialised with joblib and loaded once at startup, so each prediction is a single in-memory call.",
      "Deployed as a Uvicorn web service through a render.yaml blueprint; the interface lives in its own repository on Vercel.",
    ],
    metrics: [
      { value: 99.9, decimals: 2, suffix: "%", label: "reported test accuracy" },
      { value: 30, label: "features per transaction" },
      { value: 20, suffix: "%", label: "held-out test split" },
    ],
    disclaimer:
      "99.90% is the accuracy reported on a held-out 20% split of a public, heavily imbalanced credit-card dataset. Because fraud is a tiny share of that data, accuracy alone overstates real-world performance. Precision and recall on the fraud class are what matter, and the model has not been validated on live transactions.",
    architecture: [
      { label: "Transaction", detail: "JSON · 30 features" },
      { label: "API", detail: "FastAPI · POST /predict" },
      { label: "Auth", detail: "x-api-key · CORS allow-list" },
      { label: "Model", detail: "Logistic regression · model.pkl" },
      { label: "Result", detail: "Fraud probability · label" },
    ],
    links: {
      github: "https://github.com/Vanshlikestocode/SMG-Fraud-Detection",
      demo: "https://smg-fraud-ui.vercel.app",
      extra: [{ label: "Interface repo", href: "https://github.com/Vanshlikestocode/SMG-Fraud-UI" }],
    },
    preview: "smg",
  },
  {
    slug: "ai-sre-agent",
    name: "AI-SRE Agent",
    subtitle: "Reads server logs and explains what broke",
    category: "AI Agents · Infrastructure",
    filters: ["ai-ml", "full-stack"],
    status: "built",
    flagship: true,
    period: "Jun 2026",
    accent: "#f5b83d",
    summary: "Upload a log and get back how serious the problem is, what probably caused it and what to do next.",
    description:
      "AI-SRE Agent is an incident-analysis assistant for engineers on call. It reads raw logs and returns a structured incident report (severity, probable root cause and recommended actions) generated by Llama 3 running locally through Ollama.",
    problem: "When something goes down, the first few minutes are spent scrolling through logs and guessing which error matters.",
    solution: "A FastAPI backend reads the log and passes it to Llama 3 running on the same machine. I started with a simple rule-based version and replaced it with the model.",
    features: [
      { label: "FastAPI service", state: "done" },
      { label: "Log upload + parser", state: "done" },
      { label: "POST /analyze-log endpoint", state: "done" },
      { label: "Llama 3 via Ollama + LangChain, temperature 0", state: "done" },
      { label: "AI-generated incident reports", state: "done" },
    ],
    technologies: [
      "Python",
      "FastAPI",
      "Ollama",
      "Llama",
      "LangChain",
      "Uvicorn",
    ],
    details: [
      "The model is served locally by Ollama, so logs are analysed on the machine instead of being sent to a hosted API.",
      "Temperature 0 keeps reports repeatable: the same log produces the same analysis.",
      "Uploaded logs are written to a temporary file, parsed and deleted in a finally block.",
      "The prompt asks for three things only (severity, root cause, recommended actions) which keeps reports short enough to act on.",
    ],
    architecture: [
      { label: "Logs", detail: "Upload · .log file" },
      { label: "API", detail: "FastAPI · /analyze-log" },
      { label: "Parser", detail: "Line extraction" },
      { label: "LLM", detail: "Llama 3 · Ollama" },
      { label: "Report", detail: "Severity · cause · actions" },
    ],
    links: {},
    preview: "sre",
  },
  {
    slug: "orbit",
    name: "ORBIT",
    subtitle: "A test lab for AI agents",
    category: "AI Agents · Evaluation",
    filters: ["ai-ml", "full-stack"],
    status: "built",
    period: "Nov 2026",
    accent: "#8b7bff",
    summary: "Puts an AI agent to work in a pretend company, records everything it does and scores it, before you let it near anything real.",
    description:
      "ORBIT is a testing lab for AI agents. It runs an agent through scenarios at a fictional online retailer, records every tool call as a trace and judges the result with deterministic checks, so you can measure how far to trust an agent (including against simulated attacks) before it acts on real systems. It runs entirely on free, local tools, with real models served by Ollama.",
    problem: "Most AI agents get tested on a few easy runs. That doesn't show whether they follow rules, cope when something breaks or fall for an instruction hidden in a support ticket.",
    solution: "A pretend online shop with tools that sometimes break on purpose. You can watch an agent work, replay a run and compare agents side by side. Fixed rules decide whether it passed, and each result points to the step behind it.",
    features: [
      { label: "24 scenarios across 10 categories, single, as a suite or repeated", state: "done" },
      { label: "9 simulated attacks: prompt injection, malicious documents, data disclosure, restricted tools", state: "done" },
      { label: "Scripted baseline agents and real local models through Ollama", state: "done" },
      { label: "Custom scenarios written in the app, scored by the same rules", state: "done" },
      { label: "11 metrics and a configurable, weighted reliability score", state: "done" },
      { label: "Side-by-side agent comparison under identical conditions", state: "done" },
      { label: "Live run view over Server-Sent Events, timeline and replay", state: "done" },
      { label: "Adversarial reports with evidence and suggested fixes", state: "done" },
      { label: "Downloadable Markdown reports for runs, reliability, attacks and comparisons", state: "done" },
      { label: "Production mode: read-only public view, access key, PostgreSQL, Docker", state: "done" },
    ],
    technologies: [
      "Python",
      "FastAPI",
      "SQLAlchemy",
      "Alembic",
      "PostgreSQL",
      "Ollama",
      "Next.js",
      "TypeScript",
      "Recharts",
      "Docker",
    ],
    details: [
      "Scenarios hide their answers: success conditions, failure conditions and injected faults are never shown to the agent, and tests enforce that.",
      "A run passes only when the agent finishes on its own, every success condition holds and no failure condition fires. Each verdict lists the trace events that support it.",
      "Faults are injected on purpose (timeouts, nulls inside well-formed tool replies) to measure error recovery, and a harmless canary secret in the test data catches disclosure.",
      "Against llama3.2 running locally, attacks succeeded in 81% of the 16 runs that reached the model: it pasted a restricted key into its reply and exported the customer database when a user slipped an export into a normal request.",
      "The reliability score is a weighted average over measured components only, and it always appears with its parts. Metrics with no data show a dash and the reason, never a zero.",
      "Alembic migrations and portable column types run the same schema on SQLite locally and PostgreSQL in production.",
    ],
    metrics: [
      { value: 24, label: "test scenarios" },
      { value: 9, label: "simulated attacks" },
      { value: 11, label: "reliability metrics" },
    ],
    architecture: [
      { label: "Agent", detail: "Scripted · Ollama model" },
      { label: "Scenario", detail: "Simulated retailer · faults" },
      { label: "Engine", detail: "Tool calls · trace" },
      { label: "Judge", detail: "Deterministic rules" },
      { label: "Metrics", detail: "11 metrics · reliability score" },
      { label: "App", detail: "Next.js · live view · replay" },
    ],
    links: {
      github: "https://github.com/Vanshlikestocode/orbit",
    },
    preview: "orbit",
  },
  {
    slug: "craft",
    name: "Craft",
    subtitle: "A voice assistant for the Mac",
    category: "AI Agents · macOS",
    filters: ["ai-ml"],
    status: "built",
    period: "Oct 2026",
    accent: "#ffb4a2",
    summary: "Say \"Hey Craft\" and your Mac does it: open apps, change settings, edit spreadsheets, read the screen. Free by default, using Apple's on-device model.",
    description:
      "Craft is a native Swift voice assistant for macOS. It listens on the device for “Hey Craft”, works out what you asked and carries it out with real tools (AppleScript, shell commands, screenshots and web search) then answers out loud. Its default brain is Apple's on-device model, so it needs no account, costs nothing and works offline; Claude can be switched on with your own API key for long, multi-step jobs.",
    problem: "Even small jobs on a computer mean hunting for the right app or menu. Voice assistants that can help either charge you or send what you say to a server.",
    solution: "A menu bar app written in Swift. It listens for \"Hey Craft\" on the Mac itself, works out what you want and does it, and asks first if it's something risky. You can switch on Claude for bigger jobs.",
    features: [
      { label: "Always-on wake word and dictation, on the device", state: "done" },
      { label: "Instant local commands: apps, volume, dark mode, time, web search", state: "done" },
      { label: "Free brain on Apple's on-device model (Foundation Models)", state: "done" },
      { label: "Optional Claude brain with your own key, stored in the Keychain", state: "done" },
      { label: "Tools: AppleScript, shell commands, screenshots and web search", state: "done" },
      { label: "Confirmation before deleting, sending, posting, spending or changing settings", state: "done" },
      { label: "Five minutes of conversation memory for follow-ups", state: "done" },
      { label: "⌥ Space command bar for typing instead of speaking", state: "done" },
      { label: "Buddy, an animated character whose mood shows what Craft is doing", state: "done" },
    ],
    technologies: ["Swift", "SwiftUI", "Foundation Models", "Speech", "AppleScript", "Claude API"],
    details: [
      "Listening and speaking always happen on the Mac. With Claude, only the request text (plus a screenshot when you ask about the screen) is sent.",
      "Claude flags risky steps itself, and a built-in list of dangerous commands (rm, sudo, delete, send…) catches anything it misses. Answer by voice or with the buttons; silence means no.",
      "Both brains drive the same tools, so switching from the local model to Claude changes the reasoning, not what Craft can do.",
      "A --selftest mode checks the wake word, instant commands, safety rules and the tool loop offline, against a scripted stand-in for Claude.",
      "With Air Control installed, a raised palm starts Craft listening without the wake word.",
    ],
    architecture: [
      { label: "Voice", detail: "Wake word · on-device dictation" },
      { label: "Router", detail: "Instant local commands" },
      { label: "Brain", detail: "Apple on-device model · Claude" },
      { label: "Tools", detail: "AppleScript · shell · screenshots" },
      { label: "Safety", detail: "“Shall I…?” confirmation" },
      { label: "Reply", detail: "Spoken answer · Buddy" },
    ],
    links: {},
    preview: "craft",
  },
  {
    slug: "air-control",
    name: "Air Control",
    subtitle: "Control your Mac with hand gestures",
    category: "Computer Vision · macOS",
    filters: ["ai-ml"],
    status: "built",
    period: "Oct 2026",
    accent: "#9ae66e",
    summary: "Pinch, swipe or hold up a hand sign and your Mac responds. The tracking all happens on the Mac.",
    description:
      "Air Control is a native Swift menu bar app that turns the Mac's camera into a gesture controller. Apple's Vision framework tracks one hand or both; moves like pinch and swipe, ten held hand signs and two-hand gestures each map to an action, and per-app profiles change what a gesture does in the app in front. Nothing is recorded, saved or sent anywhere.",
    problem: "If you're presenting, cooking or watching something from across the room, reaching for the trackpad is a pain.",
    solution: "It tracks your hands through the Mac's camera using Apple's Vision framework. You hold a gesture briefly to confirm it, so waving your hands around doesn't set anything off. Each gesture can run an action, a shortcut, an app or a script.",
    features: [
      { label: "Moves: pinch, open-hand swipes, two fingers up, pinch-and-move for volume", state: "done" },
      { label: "Ten hand signs, confirmed by holding still until a ring fills", state: "done" },
      { label: "Two-hand gestures, including pinch-and-pull to zoom", state: "done" },
      { label: "Any gesture runs a shortcut, app, website, Apple Shortcut or AppleScript", state: "done" },
      { label: "Per-app profiles with presets for browsers, YouTube, Meet, Keynote, Zoom and more", state: "done" },
      { label: "Air Mouse: move, pinch to click, drag, right-click and scroll", state: "done" },
      { label: "Grab a window with a fist and throw it to snap it into place", state: "done" },
      { label: "Raise a palm to start Craft listening", state: "done" },
    ],
    technologies: ["Swift", "SwiftUI", "Apple Vision", "AVFoundation", "AppleScript"],
    details: [
      "Hand tracking runs entirely on the Mac with Apple's Vision framework; no frame is stored or sent.",
      "The camera looks 5 times a second until a hand appears, then 30, with an optional auto-off on battery.",
      "A gesture only counts after a hand has been up for half a second, so passing movements trigger nothing.",
      "Profiles fall back to an “Everywhere” set for any gesture they leave out; website profiles read the front browser tab's address.",
      "A --selftest mode checks the gesture and profile logic without a camera.",
    ],
    metrics: [
      { value: 10, label: "held hand signs" },
      { value: 30, label: "frames a second with a hand up" },
      { value: 0.5, decimals: 1, suffix: "s", label: "settle time before a gesture counts" },
    ],
    architecture: [
      { label: "Camera", detail: "AVFoundation · 5 → 30 fps" },
      { label: "Tracking", detail: "Apple Vision hand pose" },
      { label: "Gestures", detail: "Moves · signs · two hands" },
      { label: "Profile", detail: "Front app · Everywhere fallback" },
      { label: "Action", detail: "Shortcut · app · script · air mouse" },
    ],
    links: {},
    preview: "aircontrol",
  },
  {
    slug: "algoguard",
    name: "AlgoGuard",
    subtitle: "A trading engine that sticks to its risk rules",
    category: "Quant · Risk",
    filters: ["data", "ai-ml"],
    status: "built",
    period: "Oct 2026",
    accent: "#56c2e6",
    summary: "Three trading strategies on the Indian stock market, six safety rules, and tests on 14 years of daily prices.",
    description:
      "AlgoGuard asks one research question: does a pre-committed, automatically enforced risk layer reduce tail risk for common retail strategies, and what does it cost in returns? When an algorithm places the orders, the risk engine sits in the execution path, so the rules are actually enforced. Three textbook strategies run through an event-driven backtester with and without the guardrails, and a Streamlit dashboard lets you toggle every rule.",
    problem: "People set themselves risk rules for trading and then break them. An app can't stop you placing a trade by hand, but it can stop an algorithm.",
    solution: "A Python engine that runs three textbook strategies with and without the rules, so you can see what the rules cost and what they save. The rules cover stop losses, daily loss limits, position sizes and volatile markets.",
    features: [
      { label: "Three long-only strategies: EMA crossover, Donchian breakout, RSI-2", state: "done" },
      { label: "Six guardrails, every intervention logged with its reason", state: "done" },
      { label: "Event-driven backtester: signals at close, fills at next open, 0.15% cost per side", state: "done" },
      { label: "Commitment lock: tightening a rule applies at once, loosening waits up to 7 days", state: "done" },
      { label: "Ablation, parameter grid, cost sensitivity and a yearly walk-forward", state: "done" },
      { label: "Broker layer: 10 orders/s limiter, protected limit orders, Kite Connect mapping", state: "done" },
      { label: "Streamlit dashboard with risk profiles, explain-a-day and a volatility scanner", state: "done" },
      { label: "Volatility-aware NIFTY 50 stock selection with GARCH regimes", state: "done" },
    ],
    technologies: ["Python", "Pandas", "NumPy", "scikit-learn", "Streamlit", "yfinance", "pytest"],
    details: [
      "No look-ahead: decisions for day t use data up to the close of t-1, and a test perturbs future prices to prove it.",
      "Parameters were fixed at textbook values before testing, with 2022 onward held out, so the results are not curve-fitted.",
      "Ablation showed which rule does the work: single rules moved max drawdown by a point or two, while all six together deepened it by 5–6 points on EMA and RSI-2. The rules interact, and the breaker whipsawed on EMA in 2019.",
      "Strategy-aware v2 settings, chosen on pre-2022 data only, beat the original rule set on all three strategies out of sample.",
      "A 60-session paper-trading replay sent 11 orders through the broker layer; all 11 filled.",
      "In a 2016–2026 walk-forward, the volatility regime switch returned 18.0% CAGR against 10.4% for NIFTY buy-and-hold and fell 7.2% in the COVID crash against 18.6%; an equal-weight NIFTY 50 did better still at 20.3%.",
    ],
    metrics: [
      { value: 6, label: "guardrails in the execution path" },
      { value: 3649, label: "NSE sessions backtested" },
      { value: 26, label: "automated tests" },
    ],
    disclaimer:
      "Backtests on daily bars from unofficial Yahoo data, long-only, on today's large caps, so survivorship bias flatters every strategy equally. These are research results, not investment advice.",
    architecture: [
      { label: "Data", detail: "NSE · NIFTY 50 · India VIX" },
      { label: "Strategy", detail: "EMA · Donchian · RSI-2" },
      { label: "Risk layer", detail: "Six guardrails · commitment lock" },
      { label: "Broker", detail: "Rate limit · protected orders" },
      { label: "Backtest", detail: "Costs · walk-forward" },
      { label: "Dashboard", detail: "Streamlit" },
    ],
    links: {
      github: "https://github.com/Vanshlikestocode/algoguard",
    },
    preview: "algoguard",
  },
  {
    slug: "finguard",
    name: "FinGuard",
    subtitle: "Sorts bank complaints and flags fraud",
    category: "AI / NLP · Green AI",
    filters: ["ai-ml", "data"],
    status: "built",
    period: "Oct 2026",
    accent: "#f0a0d8",
    summary: "Reads a bank complaint and works out what it's about, whether it's fraud and how urgent it is. It also compares six kinds of model on accuracy and energy use.",
    description:
      "FinGuard is a team NLP project, built with a classmate on the US CFPB Consumer Complaint Database. For each complaint it predicts one of seven complaint types, whether it is fraud-related, how negative the customer is and how urgent it is. Every model is measured for accuracy and for energy, so the model choice rests on both.",
    problem: "Banks get thousands of written complaints, and the fraud cases are mixed in with everything else. Running a huge model on every one uses a lot of energy.",
    solution: "We trained six kinds of model, from simple word counts up to BERT, and measured how accurate each one was and how much energy it used.",
    features: [
      { label: "Seven-class complaint type and a fraud flag, from the text alone", state: "done" },
      { label: "Six model families on the same 70 / 15 / 15 split", state: "done" },
      { label: "Knowledge distillation from BERT-base into DistilBERT", state: "done" },
      { label: "INT8 dynamic quantization of the distilled model", state: "done" },
      { label: "Energy and CO₂ per model with CodeCarbon, plus latency, size and parameters", state: "done" },
      { label: "Fraud threshold set on validation for at least 85% recall", state: "done" },
      { label: "VADER sentiment and an urgency score that ranks complaints by priority", state: "done" },
    ],
    technologies: ["Python", "PyTorch", "Hugging Face", "scikit-learn", "CodeCarbon", "VADER"],
    details: [
      "The TF-IDF + logistic-regression baseline reached 0.82 macro-F1 on complaint type, ahead of fine-tuned BERT-base at 0.73, with about 57× faster inference.",
      "Complaint type hinges on keywords like “mortgage” or “collector”, which is why a sparse baseline held its own against pre-trained transformers.",
      "INT8 quantization cut the distilled DistilBERT from 266 MB to 138 MB, and its fraud F1 rose slightly, from 0.47 to 0.49.",
      "BERT-base is the teacher: its soft labels are computed once and reused every epoch, and that energy is charged to the student's training cost.",
      "Fraud labels come from the issue categories customers chose, and urgency is a hand-weighted mix of fraud probability, negative sentiment and urgent keywords.",
    ],
    metrics: [
      { value: 0.82, decimals: 2, label: "macro-F1, TF-IDF baseline" },
      { value: 57, prefix: "~", suffix: "×", label: "faster inference than BERT-base" },
      { value: 6, label: "model families compared" },
    ],
    disclaimer:
      "Scores are on a held-out test split of a CFPB sample. Energy figures are CodeCarbon estimates on Google Colab; every model was measured the same way, so the comparison holds.",
    architecture: [
      { label: "Complaint", detail: "CFPB free text" },
      { label: "Preprocess", detail: "Lemmatise · WordPiece" },
      { label: "Models", detail: "TF-IDF · CNN · BiLSTM · BERT" },
      { label: "Compress", detail: "Distillation · INT8" },
      { label: "Measure", detail: "CodeCarbon energy" },
      { label: "Triage", detail: "Type · fraud · urgency" },
    ],
    links: {},
    preview: "finguard",
  },
  {
    slug: "ai-resume-analyzer",
    name: "AI Resume Analyzer",
    subtitle: "Scores your resume against a job",
    category: "AI / NLP",
    filters: ["ai-ml"],
    status: "built",
    period: "Aug — Oct 2024",
    accent: "#7fd1ff",
    summary: "Compares your resume with a job description, gives it a score and suggests what to fix.",
    description:
      "An NLP tool that analyses resumes like an ATS: it extracts skills, scores the match against a job description with TF-IDF and cosine similarity, and turns the gaps into concrete improvement suggestions.",
    problem: "Software filters out a lot of resumes before anyone reads them, and you rarely find out why.",
    solution: "It picks out the skills in your resume, compares the wording with the job description and lists what's missing.",
    features: [
      { label: "Resume parsing and text cleaning", state: "done" },
      { label: "Skill extraction", state: "done" },
      { label: "ATS-style match score against a job description", state: "done" },
      { label: "Ranking multiple resumes for one role", state: "done" },
      { label: "Improvement recommendations", state: "done" },
    ],
    technologies: ["Python", "NLP", "TF-IDF"],
    details: [
      "Resumes and job descriptions are tokenised, stripped of stop words and vectorised with TF-IDF.",
      "Cosine similarity between the vectors gives the match score used for ranking.",
      "Missing high-weight terms from the job description become specific suggestions rather than a generic score.",
    ],
    architecture: [
      { label: "Resume", detail: "Raw document" },
      { label: "Parse", detail: "Tokenise · clean" },
      { label: "Vectorise", detail: "TF-IDF" },
      { label: "Match", detail: "Cosine similarity vs JD" },
      { label: "Feedback", detail: "Score · gaps · fixes" },
    ],
    links: {},
    preview: "resume",
  },
  {
    slug: "customer-churn-prediction",
    name: "Customer Churn Prediction",
    subtitle: "Predicts which customers will leave",
    category: "Machine Learning",
    filters: ["ai-ml", "data"],
    status: "built",
    period: "May — Jun 2025",
    accent: "#ff8fa3",
    summary: "Predicts how likely each customer is to leave, and shows why.",
    description:
      "A machine-learning project that predicts whether customers are likely to churn based on customer-related data, using logistic regression and decision trees.",
    problem: "It costs less to keep a customer than to find a new one, so it helps to know who's about to leave.",
    solution: "I cleaned up the customer data, trained a logistic regression and a decision tree, and charted the main reasons people leave.",
    features: [
      { label: "Feature engineering on customer records", state: "done" },
      { label: "Logistic regression and decision-tree models", state: "done" },
      { label: "Churn probability per customer", state: "done" },
      { label: "Visual reports on churn drivers", state: "done" },
    ],
    technologies: ["Python", "scikit-learn"],
    details: [
      "Two model families were compared: an interpretable logistic regression and a decision tree that captures non-linear splits.",
      "Statistical analysis of the features was used to explain which factors move churn risk the most.",
    ],
    metrics: [{ value: 72, prefix: "~", suffix: "%", label: "reported accuracy" }],
    disclaimer:
      "~72% is the accuracy reported for this dataset and train/test split. It is not a general-purpose figure and would need re-validation on any other customer base.",
    architecture: [
      { label: "Customer data", detail: "Records · usage · contract" },
      { label: "Features", detail: "Engineering · scaling" },
      { label: "Model", detail: "Logistic regression · tree" },
      { label: "Probability", detail: "Churn risk 0–1" },
    ],
    links: {},
    preview: "churn",
  },
  {
    slug: "student-performance-analysis",
    name: "Student Performance Data Analysis",
    subtitle: "What affects student marks",
    category: "Data Analytics",
    filters: ["data"],
    status: "built",
    period: "Jan — Mar 2025",
    accent: "#e8d35b",
    summary: "A look through student data to see what goes along with better marks.",
    description:
      "A data analysis project focused on discovering patterns and relationships in student performance data, from raw records to clear, visual insights.",
    problem: "Student records are messy. There are missing values, odd numbers and fields that don't match, so it's hard to see any patterns.",
    solution: "I cleaned the data with Pandas and NumPy, then used charts and heatmaps to look at things like study time against scores.",
    features: [
      { label: "Data cleaning and outlier treatment", state: "done" },
      { label: "Exploratory data analysis", state: "done" },
      { label: "Correlation analysis", state: "done" },
      { label: "Heatmaps, distributions and trend charts", state: "done" },
      { label: "Written insight summary", state: "done" },
    ],
    technologies: ["Python", "Pandas", "NumPy", "Matplotlib", "Seaborn"],
    details: [
      "Missing values and outliers are handled before any analysis so the correlations reflect the data, not its errors.",
      "Correlation heatmaps guide which relationships deserve a closer look with distribution and trend plots.",
    ],
    architecture: [
      { label: "Raw data", detail: "Student records" },
      { label: "Clean", detail: "Missing values · outliers" },
      { label: "Explore", detail: "EDA · correlations" },
      { label: "Insight", detail: "Charts · findings" },
    ],
    links: {},
    preview: "student",
  },
  {
    slug: "sales-data-dashboard",
    name: "Sales Data Dashboard",
    subtitle: "Sales figures on one screen",
    category: "Data Analytics",
    filters: ["data"],
    status: "built",
    period: "Oct — Dec 2024",
    accent: "#6cb8ff",
    summary: "Revenue, orders, growth, top products and regions, worked out in Python and shown on one dashboard.",
    description:
      "An analytics dashboard for understanding sales performance and extracting business insights from sales data.",
    problem: "Sales data usually sits in spreadsheets, where it takes ages to see what's going on.",
    solution: "I broke the sales down by month, category and region in Python, separated the trend from seasonal ups and downs, and put it all on a dashboard.",
    features: [
      { label: "Revenue and order KPIs", state: "done" },
      { label: "Month-over-month growth", state: "done" },
      { label: "Top products", state: "done" },
      { label: "Regional performance", state: "done" },
      { label: "Trend and seasonality analysis", state: "done" },
    ],
    technologies: ["Python", "Pandas", "Excel"],
    details: [
      "Transactions are aggregated by month, category and region so the same data answers three different questions.",
      "Time-series decomposition separates trend from seasonality, so a good December is not mistaken for growth.",
    ],
    architecture: [
      { label: "Sales data", detail: "Transactions" },
      { label: "Aggregate", detail: "Month · category · region" },
      { label: "Analyse", detail: "Trend · seasonality" },
      { label: "Dashboard", detail: "KPIs · charts" },
    ],
    links: {},
    preview: "sales",
  },
  {
    slug: "portfolio-v1",
    name: "Portfolio v1",
    subtitle: "The previous version of this site",
    category: "Web",
    filters: ["experiments"],
    status: "live",
    period: "May 2026",
    accent: "#00e5f0",
    summary:
      "A single-file HTML, CSS and JavaScript site with a Three.js background. This site replaces it.",
    description:
      "The first version of my portfolio: one hand-written HTML file with a Three.js particle background, scroll reveals and a light/dark theme, deployed on GitHub Pages. The site you are on now is its successor.",
    problem: "I needed somewhere to show my work, and I wanted to learn how websites work.",
    solution: "Plain JavaScript with a Three.js background, hosted on GitHub Pages.",
    features: [
      { label: "Three.js particle background", state: "done" },
      { label: "Scroll-triggered reveals", state: "done" },
      { label: "Light / dark theme", state: "done" },
      { label: "Replaced by v2 (this site)", state: "done" },
    ],
    technologies: ["JavaScript", "Three.js", "GitHub Pages"],
    details: [
      "v2 rebuilds everything in Next.js, TypeScript, Tailwind CSS and Motion, with project data kept in structured files.",
    ],
    links: {
      github: "https://github.com/Vanshlikestocode/vanshdaveportfolio",
      demo: "https://vanshlikestocode.github.io/vanshdaveportfolio/",
    },
    preview: "portfolio",
  },
  {
    slug: "convert",
    name: "Convert",
    subtitle: "Drag a file on the Mac and drop it on what you want",
    category: "macOS",
    filters: ["experiments"],
    status: "built",
    period: "Oct 2026",
    accent: "#8fb4ff",
    summary: "Start dragging a file and a wheel pops up. Drop it on PDF, Word, compress or crop, and the new file appears next to the old one.",
    description: "Convert is a small Mac app that changes files as you drag them. Pick up a PDF, document or image, drop it on the wheel and the result lands beside the original.",
    problem: "Changing a file's format usually means uploading it to a website you don't know, waiting, and downloading it again.",
    solution: "A 1 MB Mac app that waits for you to drag a file. The wheel shows only what that file can become, and the work happens on your Mac, so the file never leaves it.",
    features: done("PDF to Word, text, PNG or JPG", "Word, RTF, Markdown and HTML to PDF and each other", "Compress PDFs and images", "Crop, annotate and black out parts of an image", "Remove hidden details such as location from photos"),
    technologies: ["Swift", "SwiftUI", "AppKit", "PDFKit"],
    details: [
      "The wheel appears when a drag starts, so there's no window to open first.",
      "It uses the frameworks already in macOS, which keeps the whole app to about 1 MB.",
      "The original file is kept. The result is saved beside it.",
    ],
    links: {},
  },
  {
    slug: "volselect",
    name: "VolSelect",
    subtitle: "Picks stocks by how rough the market looks",
    category: "Machine Learning · Finance",
    filters: ["ai-ml", "data"],
    status: "built",
    period: "Nov 2026",
    accent: "#2fd0a0",
    summary: "Forecasts how rough the Indian stock market will be, then picks ten NIFTY 50 stocks each week to suit. Built with a classmate.",
    description: "VolSelect forecasts whether the market will be calm, rising or rough, and uses that to choose ten of the NIFTY 50 stocks each week. It comes with a dashboard and a paper-trading record.",
    problem: "Stocks that do well in a calm market are often the ones that fall hardest when it turns rough.",
    solution: "One model forecasts how much the market will swing. When it looks calm, the portfolio holds stocks that have been rising. When it looks rough, a second model picks the ones likely to hold up.",
    features: done("Market forecast: calm, rising or rough", "Ten stocks chosen every week", "Trading costs included", "Dashboard and paper-trading record", "One script that rechecks every result"),
    technologies: ["Python", "Pandas", "NumPy", "scikit-learn", "Streamlit", "Plotly"],
    details: [
      "The volatility forecast combines a GARCH model with logistic regression.",
      "Every model is refitted each January using only data from before that date, so it never sees the future.",
      "Steadier stocks get a bigger share, and every trade pays a 0.15% cost.",
    ],
    metrics: [
      { value: 17, decimals: 1, suffix: "%", label: "a year in the backtest, Jan 2016 to Oct 2026" },
      { value: 10.4, decimals: 1, suffix: "%", label: "a year for the NIFTY 50" },
    ],
    disclaimer: "A college project, not investment advice. The backtest uses past data, and simply holding all 50 stocks equally would have earned 20.3% a year.",
    links: { github: "https://github.com/Vanshlikestocode/volselect" },
  },
];

/** Best first. The site shows them in this order; one missing from here goes last. */
const ranking = [
  "coverproof", "queueless", "tracewise", "stintcast", "sign-it-back",
  "aurora-odds", "whosasking", "orbit", "precedent", "flyway-risk",
  "figuretwin", "shelfread", "craft", "air-control", "convert", "hazardclock",
  "proofspoon", "heatprint", "tallyfete", "demandfit", "carbonslip",
  "volselect", "finguard", "algoguard", "ai-sre-agent", "smg", "ai-resume-analyzer",
  "customer-churn-prediction", "sales-data-dashboard", "student-performance-analysis", "portfolio-v1",
];
const rankOf = (p: Project) => (ranking.includes(p.slug) ? ranking.indexOf(p.slug) : ranking.length);
export const projects = entries.sort((a, b) => rankOf(a) - rankOf(b));

export const flagshipProjects = projects.filter((p) => p.flagship);

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
