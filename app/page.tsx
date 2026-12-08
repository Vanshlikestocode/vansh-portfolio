import Link from "next/link";
import { GuessScene } from "@/components/play/GuessScene";
import { HeroScene } from "@/components/play/HeroScene";
import { LeadScene } from "@/components/play/LeadScene";
import { Mistakes } from "@/components/play/Mistakes";
import { Mumbai } from "@/components/play/Mumbai";
import { Tools, type Tool } from "@/components/play/Tools";
import { Wall, type WallItem } from "@/components/play/Wall";
import model from "@/data/doodle.json";
import { doodles } from "@/data/doodles";
import { guesses } from "@/data/play";
import { getProject, projects } from "@/data/projects";
import { endScene, leadScenes, sceneProps } from "@/data/scenes";
import { site } from "@/data/site";

const all = projects.filter((p) => p.slug !== "portfolio-v1");
// The ones with something to watch go in front.
const wall: WallItem[] = all
  .map((p) => ({ slug: p.slug, name: p.name, accent: p.accent, image: p.image ?? `/work/beads/${p.slug}.jpg`, clip: !!p.links.demo && p.slug !== "queueless" }))
  .sort((a, b) => Number(b.clip || b.slug === "queueless") - Number(a.clip || a.slug === "queueless"));
const names = [...new Set(all.flatMap((p) => p.technologies))];
const tools: Tool[] = names
  .map((name) => ({ name, projects: all.filter((p) => p.technologies.includes(name)).map(({ slug, name: n }) => ({ slug, name: n })) }))
  .filter((t) => t.projects.length > 1)
  .sort((a, b) => b.projects.length - a.projects.length)
  .slice(0, 16);
const homeRounds = ["whosasking", "precedent", "shelfread", "flyway-risk"].map((s) => guesses.find((g) => g.slug === s)!);

const calm = (field: string) => ({ ...sceneProps({ shape: "dust", field, bead: field, spark: field }), "data-dim": "0.75" });

export default function Home() {
  return (
    <>
      <HeroScene doodles={doodles} tested={model.test} right={model.right} />

      <div id="work">
        {leadScenes.map((s) => <LeadScene key={s.slug} scene={s} project={getProject(s.slug)!} />)}
      </div>

      <GuessScene rounds={homeRounds} title="Guess the score" colours={{ field: "#2a7bff", bead: "#3f5f99", spark: "#ff5fa8" }} />

      <section {...calm("#ffb020")} className="mistakes relative px-5 py-24 sm:px-10 lg:px-16">
        <Mistakes names={doodles.map((d) => d.name)} counts={model.confusion} />
      </section>

      <section id="projects" {...calm("#8a4dff")} className="relative overflow-hidden py-24 lg:py-32">
        <h2 className="display px-5 text-[clamp(2.4rem,5.4vw,5.2rem)] sm:px-10 lg:px-16">All {all.length} projects</h2>
        <p className="mt-3 px-5 text-lg sm:px-10 sm:text-xl lg:px-16">Drag the wall to spin it.</p>
        <Wall items={wall} />
        <details className="mt-14 px-5 sm:px-10 lg:px-16">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-lg font-bold underline underline-offset-4">See them as a list</summary>
          <ul className="mt-4 border-t-2 border-light/60">
            {all.map((p) => (
              <li key={p.slug} className="border-b border-light/20">
                <Link href={`/work/${p.slug}`} className="row" style={{ "--c": p.accent } as React.CSSProperties}>
                  <span className="text-2xl font-bold">{p.name}</span>
                  <span>{p.subtitle}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </section>

      <Mumbai>
        <h2 className="max-w-[22ch] text-[clamp(1.8rem,3.4vw,3.4rem)] font-semibold leading-[1.1]">
          I study AI in Mumbai, and I spend most of my free time building things.
        </h2>
        <div className="mt-5 max-w-[56ch] space-y-3 leading-snug sm:text-lg">
          <p>
            I mostly use Python and TypeScript, and I work on everything from the model to the screens. If something makes
            predictions, I test it on data it hasn&apos;t seen before and put the score on the page, even when it&apos;s bad.
          </p>
          <p>
            I&apos;m doing a B.Tech in Artificial Intelligence at NMIMS MPSTME and I graduate in 2028. I&apos;ve also finished
            Harvard&apos;s CS50.
          </p>
        </div>
      </Mumbai>

      <section {...calm("#ff7a3c")} className="relative px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
        <h2 className="text-2xl font-bold">Tools I use. Throw them around, or pick one to see where.</h2>
        <Tools tools={tools} />
      </section>

      <section id="contact" {...sceneProps(endScene)} className="scene">
        <div className="scene-text">
          <h2 className="display text-[clamp(2.6rem,6.1vw,6.4rem)]">Get in touch</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`mailto:${site.links.email}`} className="btn btn-solid">Email me</a>
            <a href={site.links.linkedin!} className="btn btn-line" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={site.links.github!} className="btn btn-line" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
      </section>
    </>
  );
}
