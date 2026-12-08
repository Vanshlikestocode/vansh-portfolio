import Link from "next/link";
import { GuessScene } from "@/components/play/GuessScene";
import { HeroScene } from "@/components/play/HeroScene";
import { LeadScene } from "@/components/play/LeadScene";
import { Reel, type ReelItem } from "@/components/play/Reel";
import { Tools, type Tool } from "@/components/play/Tools";
import { guesses } from "@/data/play";
import { getProject, projects } from "@/data/projects";
import { endScene, leadScenes, sceneProps } from "@/data/scenes";
import { site } from "@/data/site";

const all = projects.filter((p) => p.slug !== "portfolio-v1");
const leads = new Set(leadScenes.map((s) => s.slug));
const reel: ReelItem[] = all
  .filter((p) => !leads.has(p.slug))
  .map((p) => ({
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    accent: p.accent,
    image: p.image ?? `/work/beads/${p.slug}.jpg`,
    clip: !!p.links.demo && p.slug !== "queueless",
    filters: p.filters,
  }));
const names = [...new Set(all.flatMap((p) => p.technologies))];
const tools: Tool[] = names
  .map((name) => ({ name, projects: all.filter((p) => p.technologies.includes(name)).map(({ slug, name: n }) => ({ slug, name: n })) }))
  .filter((t) => t.projects.length > 1)
  .sort((a, b) => b.projects.length - a.projects.length)
  .slice(0, 16);
const homeRounds = ["whosasking", "precedent", "shelfread", "flyway-risk"].map((s) => guesses.find((g) => g.slug === s)!);

export default function Home() {
  return (
    <>
      <HeroScene />

      <div id="work">
        {leadScenes.map((s) => <LeadScene key={s.slug} scene={s} project={getProject(s.slug)!} />)}
      </div>

      <GuessScene rounds={homeRounds} title="How good are they, really?" colours={{ field: "#7fd6f7", bead: "#b9e9fb", spark: "#d6145f" }} />

      <section id="projects" className="relative overflow-hidden bg-jasmine py-24 lg:py-32">
        <h2 className="display mb-8 max-w-[14ch] px-5 text-[clamp(2.4rem,5.4vw,5.2rem)] sm:px-10 lg:px-16">{reel.length} more things I&apos;ve built</h2>
        <Reel items={reel} />
        <details className="mt-14 px-5 sm:px-10 lg:px-16">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-lg font-bold underline underline-offset-4">All {all.length} as a list</summary>
          <ul className="mt-4 border-t-2 border-aubergine">
            {all.map((p) => (
              <li key={p.slug} className="border-b border-aubergine/25">
                <Link href={`/work/${p.slug}`} className="row" style={{ "--c": p.accent } as React.CSSProperties}>
                  <span className="text-2xl font-bold">{p.name}</span>
                  <span>{p.subtitle}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </section>

      <section id="about" className="relative bg-aubergine px-5 py-24 text-jasmine sm:px-10 lg:px-16 lg:py-32">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-24">
          <p className="max-w-[24ch] text-[clamp(1.8rem,3.4vw,3.2rem)] font-semibold leading-[1.12] text-marigold">
            I like the part after it works: finding out how often it doesn&apos;t.
          </p>
          <div className="max-w-[56ch] space-y-5 text-lg leading-relaxed">
            <p>
              I train models, build the API and make the interface, mostly in Python and TypeScript. When a project makes
              predictions, I test it on data it has never seen and publish the score, good or bad.
            </p>
            <p>
              I&apos;m studying for a {site.education.degree.replace("—", "in")} at NMIMS MPSTME in Mumbai and graduate in
              2028. I&apos;ve also completed Harvard&apos;s CS50.
            </p>
          </div>
        </div>
        <h2 className="mt-20 text-2xl font-bold">What I build with. Throw them around, or pick one.</h2>
        <Tools tools={tools} />
      </section>

      <section id="contact" {...sceneProps(endScene)} className="scene">
        <div className="scene-text">
          <h2 className="display text-[clamp(2.6rem,6.1vw,6.4rem)]">Say hello.</h2>
          <p className="mt-5 max-w-[34ch] text-lg leading-snug sm:text-xl">
            I&apos;m looking for AI, data and software internships, in Mumbai or remote.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={`mailto:${site.links.email}`} className="btn btn-solid">Email me</a>
            <a href={site.links.linkedin!} className="btn btn-line" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={site.links.github!} className="btn btn-line" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
      </section>
    </>
  );
}
