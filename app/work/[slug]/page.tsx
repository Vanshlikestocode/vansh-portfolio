import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuessScene } from "@/components/play/GuessScene";
import { ProductWindow } from "@/components/work/ProductWindow";
import { ProjectPreview } from "@/components/work/ProjectPreview";
import { CiteScene, DemandScene, LitText, LogScene, PipelineScene, RaceScene, SpotScene, ToyScene } from "@/components/work/Scenes";
import { Counter } from "@/components/ui/Counter";
import { embeddable, guesses, spots, type Spot } from "@/data/play";
import { getProject, projects } from "@/data/projects";
import { projectScene, sceneProps, type Scene } from "@/data/scenes";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const title = `${project.name}: ${project.subtitle}`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { title, description: project.summary, url: `/work/${project.slug}`, type: "article" },
    twitter: { title, description: project.summary },
  };
}

const calm = (field: string) => ({ ...sceneProps({ shape: "dust", field, bead: field, spark: field }), "data-dim": "0.75" });
const cards = ["#ffb81c", "#ff9dbb", "#8fe0bd", "#b9a8ff", "#d8e64c", "#ff8f75"];

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const { demo, github, extra = [] } = project.links;
  const scene = projectScene(project);
  const guess = guesses.find((g) => g.slug === slug);
  const spot = spots[slug];
  const still = project.image ?? `/work/beads/${slug}.jpg`;

  return (
    <article>
      <section {...sceneProps(scene)} className="scene">
        <div className="scene-text">
          <h1 className="display text-[clamp(2.3rem,5.4vw,5.6rem)] [overflow-wrap:anywhere]">{project.name}</h1>
          <p className="mt-4 max-w-[40ch] text-lg leading-snug sm:text-xl">{project.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {demo && <a href={demo} className="btn btn-solid" target="_blank" rel="noopener noreferrer">Open it</a>}
            {github && <a href={github} className="btn btn-line" target="_blank" rel="noopener noreferrer">Code</a>}
            {extra.map((l) => <a key={l.href} href={l.href} className="btn btn-line" target="_blank" rel="noopener noreferrer">{l.label}</a>)}
          </div>
        </div>
      </section>

      {(project.image || project.preview) && (
        <section {...calm(scene.field)} className="relative px-4 py-20 sm:px-10 lg:px-16 lg:py-28">
          {project.image ? (
            <ProductWindow slug={slug} name={project.name} image={still} demo={demo} clip={!!demo} embed={embeddable.has(slug)} />
          ) : (
            <div className="mx-auto max-w-5xl" aria-hidden="true"><ProjectPreview kind={project.preview!} /></div>
          )}
          {embeddable.has(slug) && !project.image && <div className="mt-12"><ProductWindow slug={slug} name={project.name} image={still} demo={demo} clip embed /></div>}
        </section>
      )}

      <section {...sceneProps({ shape: "dust", field: "#5d4f78", bead: "#7d7290", spark: "#7d7290" })} className="scene">
        <div className="scene-text">
          <h2 className="mb-4 text-2xl font-bold">The problem</h2>
          <LitText text={project.problem} />
        </div>
      </section>

      <section {...sceneProps(scene)} data-yaw="0.8" className="scene">
        <div className="scene-text">
          <h2 className="mb-4 text-2xl font-bold">What I built</h2>
          <p className="max-w-[46ch] text-lg leading-snug lg:text-[1.55rem]">{project.solution}</p>
        </div>
      </section>

      <Play slug={slug} spot={spot} scene={scene} />

      {project.architecture && (
        <PipelineScene nodes={project.architecture} colours={{ field: "#2a7bff", bead: "#3f5f99", spark: "#ff5fa8" }} />
      )}

      {guess && <GuessScene rounds={[guess]} title="Guess the score" colours={{ field: "#9a3cff", bead: "#5a3f86", spark: "#ffc27a" }} />}

      <section {...calm(scene.field)} className="relative px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
        {project.metrics && (
          <dl className="mb-20 flex flex-wrap gap-x-16 gap-y-8">
            {project.metrics.map((m) => (
              <div key={m.label} className="flex flex-col-reverse">
                <dt className="max-w-[24ch]">{m.label}</dt>
                <dd className="display text-[clamp(2.6rem,6vw,5.5rem)]">
                  {m.prefix}
                  <Counter value={m.value} decimals={m.decimals} />
                  {m.suffix}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {project.disclaimer && <p className="-mt-12 mb-20 max-w-[70ch]">{project.disclaimer}</p>}

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="self-start lg:sticky lg:top-28">
            <h2 className="display text-[clamp(2.2rem,4.6vw,4.6rem)]">The details</h2>
            <p className="mt-6 max-w-[44ch] text-lg">Built with {project.technologies.join(", ")}.</p>
          </div>
          <ol className="stack">
            {project.details.map((d, i) => (
              <li key={d} style={{ "--c": cards[i % cards.length], top: `calc(6rem + ${i * 0.9}rem)` } as React.CSSProperties}>{d}</li>
            ))}
          </ol>
        </div>

        <h2 className="mt-24 text-2xl font-bold">Features</h2>
        <ul className="mt-4 grid gap-x-12 border-t-2 border-light/60 sm:grid-cols-2">
          {project.features.map((f) => <li key={f.label} className="border-b border-light/20 py-3 text-lg">{f.label}</li>)}
        </ul>
      </section>

      <section {...sceneProps(projectScene(next))} className="scene scene-end">
        <div className="scene-text">
          <p className="text-xl font-semibold">Next project</p>
          <h2 className="display mt-2 text-[clamp(2.3rem,5.4vw,5.6rem)] [overflow-wrap:anywhere]">{next.name}</h2>
          <p className="mt-4 max-w-[38ch] text-lg leading-snug sm:text-xl">{next.subtitle}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/work/${next.slug}`} className="btn btn-solid">Open project</Link>
            <Link href="/#projects" className="btn btn-line">All projects</Link>
          </div>
        </div>
      </section>
    </article>
  );
}

function Play({ slug, spot, scene }: { slug: string; spot?: Spot; scene: Scene }) {
  switch (slug) {
    case "coverproof":
      return <CiteScene scene={scene} />;
    case "tracewise":
      return <LogScene scene={scene} />;
    case "stintcast":
      return <RaceScene scene={scene} />;
    case "demandfit":
      return <DemandScene scene={scene} />;
    case "aurora-odds":
      return <ToyScene slug={slug} scene={scene} title="Try it" />;
    case "sign-it-back":
    case "air-control":
      return <ToyScene slug="sign-it-back" scene={scene} title="Try it" />;
    default:
      return spot ? <SpotScene spot={spot} scene={scene} /> : null;
  }
}
