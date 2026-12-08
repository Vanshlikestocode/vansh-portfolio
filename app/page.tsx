import Image from "next/image";
import Link from "next/link";
import { Beads } from "@/components/story/Beads";
import { endScene, heroScene, leadScenes } from "@/data/scenes";
import { getProject, projects, type Project } from "@/data/projects";
import { site } from "@/data/site";

const scenes = [heroScene, ...leadScenes, endScene];
const leadSlugs = new Set(leadScenes.map((s) => s.slug));
const rest = projects.filter((p) => !leadSlugs.has(p.slug) && p.slug !== "portfolio-v1");
const pictured = rest.filter((p) => p.image);
const listed = rest.filter((p) => !p.image);

export default function Home() {
  return (
    <>
      <Beads scenes={scenes} />

      <section data-scene className="scene">
        <div className="scene-text">
          <h1 className="display text-[clamp(2.5rem,5.5vw,6rem)]">
            I build AI tools and publish what they get wrong.
          </h1>
          <p className="mt-5 max-w-[34ch] text-lg leading-snug sm:text-xl">
            I&apos;m Vansh Dave, a third-year AI student in Mumbai. I&apos;m available now for internships.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#work" className="btn btn-solid">See the work</a>
            <button type="button" data-five="" className="btn btn-line motion-reduce:hidden">High five</button>
          </div>
        </div>
      </section>

      <div id="work">
        {leadScenes.map((s) => {
          const p = getProject(s.slug)!;
          return (
            <section key={s.slug} data-scene className="scene">
              <div className="scene-text">
                <h2 className="display text-[clamp(2.6rem,5.6vw,5.6rem)]">{p.name}</h2>
                <p className="mt-4 max-w-[38ch] text-lg leading-snug sm:text-xl">{s.line}</p>
                <dl className="mt-6 grid max-w-xl gap-x-8 gap-y-3 sm:grid-cols-2">
                  <div>
                    <dt className="font-bold">What it does well</dt>
                    <dd className="mt-1 leading-snug">
                      <strong className="display mr-1.5 text-2xl">{s.figure}</strong>
                      {s.figureLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold">What it gets wrong</dt>
                    <dd className="mt-1 leading-snug">{s.miss}</dd>
                  </div>
                </dl>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href={p.links.demo} className="btn btn-solid" target="_blank" rel="noopener noreferrer">
                    Try {p.name}
                  </a>
                  <Link href={`/work/${p.slug}`} className="btn btn-line">How it works</Link>
                </div>
                <Image src={p.image!} alt="" width={1440} height={900} sizes="480px" className="nogl-only mt-6 w-full max-w-md" />
              </div>
            </section>
          );
        })}
      </div>

      <section id="projects" className="relative bg-jasmine px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
        <h2 className="display max-w-[14ch] text-[clamp(2.4rem,5.4vw,5.2rem)]">{rest.length} more things I&apos;ve built</h2>
        <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-6">
          {pictured.map((p, i) => <Shot key={p.slug} p={p} span={i === pictured.length - 1 && i % 5 === 0 ? 6 : i % 5 < 2 ? 3 : 2} />)}
        </ul>
        <ul className="mt-20 border-t-2 border-aubergine">
          {listed.map((p) => (
            <li key={p.slug} className="border-b border-aubergine/25">
              <Link href={`/work/${p.slug}`} className="grid gap-x-8 py-4 transition-colors duration-200 hover:bg-marigold sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-baseline sm:px-3">
                <span className="text-2xl font-bold">{p.name}</span>
                <span>{p.subtitle}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="about" className="relative grid gap-12 bg-aubergine px-5 py-24 text-jasmine sm:px-10 lg:grid-cols-[1.25fr_1fr] lg:gap-24 lg:px-16 lg:py-32">
        <p className="max-w-[24ch] text-[clamp(1.8rem,3.4vw,3.2rem)] font-semibold leading-[1.12] text-marigold">
          I like the part after it works: finding out how often it doesn&apos;t.
        </p>
        <div className="max-w-[56ch] space-y-5 text-lg leading-relaxed">
          <p>
            I train models, build the API and make the interface, mostly in Python and TypeScript. When a
            project makes predictions, I test it on data it has never seen and publish the score, good or bad.
          </p>
          <p>
            I&apos;m studying for a {site.education.degree.replace("—", "in")} at NMIMS MPSTME in Mumbai and graduate in
            2028. I&apos;ve also completed Harvard&apos;s CS50.
          </p>
        </div>
      </section>

      <section id="contact" data-scene className="scene">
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

function Shot({ p, span }: { p: Project; span: 2 | 3 | 6 }) {
  return (
    <li className={{ 2: "lg:col-span-2", 3: "lg:col-span-3", 6: "sm:col-span-2 lg:col-span-6" }[span]}>
      <Link href={`/work/${p.slug}`} className="group block">
        <span className="block overflow-hidden" style={{ backgroundColor: p.accent }}>
          <Image
            src={p.image!}
            alt={`${p.name} screenshot`}
            width={1440}
            height={900}
            sizes="(min-width:1024px) 45vw, (min-width:640px) 50vw, 100vw"
            className={`${span === 6 ? "aspect-[16/10] lg:aspect-[21/9]" : "aspect-[16/10]"} w-full object-cover object-top transition-transform duration-500 ease-out group-hover:translate-x-3 group-hover:-translate-y-3`}
          />
        </span>
        <span className="mt-4 block text-2xl font-bold leading-tight">{p.name}</span>
        <span className="mt-1 block max-w-[42ch]">{p.subtitle}</span>
      </Link>
    </li>
  );
}
