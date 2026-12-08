import Image from "next/image";
import Link from "next/link";
import { Clip } from "@/components/play/Clip";
import { GuessScene } from "@/components/play/GuessScene";
import { HeroScene } from "@/components/play/HeroScene";
import { LeadScene } from "@/components/play/LeadScene";
import { Mumbai } from "@/components/play/Mumbai";
import { ProjectList } from "@/components/play/ProjectList";
import { Tools, type Tool } from "@/components/play/Tools";
import { Wall, type WallItem } from "@/components/play/Wall";
import { doodles } from "@/data/doodles";
import { guesses } from "@/data/play";
import { getProject, projects } from "@/data/projects";
import { endScene, leadScenes, sceneProps } from "@/data/scenes";
import { site } from "@/data/site";

const all = projects.filter((p) => p.slug !== "portfolio-v1");
const wall: WallItem[] = all
  .map((p) => ({ slug: p.slug, name: p.name, accent: p.accent, image: `/wall/${p.image?.match(/([\w-]+)\.\w+$/)?.[1] ?? p.slug}.webp`, clip: !!p.links.demo && p.slug !== "queueless" }));
const names = [...new Set(all.flatMap((p) => p.technologies))];
const tools: Tool[] = names
  .map((name) => ({ name, projects: all.filter((p) => p.technologies.includes(name)).map(({ slug, name: n }) => ({ slug, name: n })) }))
  .filter((t) => t.projects.length > 1)
  .sort((a, b) => b.projects.length - a.projects.length)
  .slice(0, 16);
const spotlight = getProject("flyway-risk")!;
const homeRounds = ["whosasking", "precedent", "shelfread", "flyway-risk"].map((s) => guesses.find((g) => g.slug === s)!);

const calm = (field: string) => ({ ...sceneProps({ shape: "dust", field, bead: field, spark: field }), "data-dim": "0.75" });

export default function Home() {
  return (
    <>
      <HeroScene doodles={doodles} />

      <div id="work">
        {leadScenes.map((s) => <LeadScene key={s.slug} scene={s} project={getProject(s.slug)!} />)}
      </div>

      <GuessScene rounds={homeRounds} title="Guess the score" colours={{ field: "#2a7bff", bead: "#3f5f99", spark: "#ff5fa8" }} />

      <section {...calm("#ffb020")} className="relative grid items-center gap-10 px-5 py-24 sm:px-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16 lg:px-16 lg:py-32">
        <div>
          <h2 className="display text-[clamp(2.6rem,5.6vw,5.6rem)]">{spotlight.name}</h2>
          <p className="mt-3 max-w-[38ch] text-lg leading-snug sm:text-xl">{spotlight.summary}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={`/work/${spotlight.slug}`} className="btn btn-solid">Details</Link>
            <a href={spotlight.links.demo} className="btn btn-line" target="_blank" rel="noopener noreferrer">Open the app</a>
          </div>
        </div>
        <Link href={`/work/${spotlight.slug}`} aria-hidden="true" tabIndex={-1} className="relative block aspect-[960/532] overflow-hidden rounded-2xl shadow-[0_0_0_1px_rgb(255_255_255/0.18),0_2rem_7rem_rgb(0_0_0/0.6)]">
          <Image src={spotlight.image!} alt="" fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover object-left-top" />
          <Clip slug={spotlight.slug} poster={spotlight.image!} className="absolute inset-0 size-full object-cover object-left-top" />
        </Link>
      </section>

      <section id="projects" className="relative overflow-hidden py-24 lg:py-32">
        <h2 className="display px-5 text-[clamp(2.4rem,5.4vw,5.2rem)] sm:px-10 lg:px-16">All {all.length} projects</h2>
        <p className="mt-3 px-5 text-lg sm:px-10 sm:text-xl lg:px-16"><span className="max-lg:hidden pointer-coarse:hidden">Drag the wall to spin it.</span><span className="lg:pointer-fine:hidden">Swipe to see them all.</span></p>
        <Wall items={wall} />
        <ProjectList items={all.map(({ slug, name, subtitle, accent }) => ({ slug, name, subtitle, accent }))} />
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
            I&apos;m doing a B.Tech in Artificial Intelligence at NMIMS MPSTME. I&apos;ve also finished Harvard&apos;s CS50.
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
