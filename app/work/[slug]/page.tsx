import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectPreview } from "@/components/work/ProjectPreview";
import { getProject, projects } from "@/data/projects";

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

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const { demo, github, extra = [] } = project.links;

  return (
    <article>
      <header className="px-5 pb-16 pt-32 sm:px-10 lg:px-16 lg:pt-40" style={{ backgroundColor: project.accent }}>
        <h1 className="display max-w-[16ch] text-[clamp(2.4rem,7vw,6.5rem)]">{project.name}</h1>
        <p className="mt-5 max-w-[52ch] text-xl leading-snug sm:text-2xl">{project.summary}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {demo && <a href={demo} className="btn btn-solid" target="_blank" rel="noopener noreferrer">Try it</a>}
          {github && <a href={github} className="btn btn-line" target="_blank" rel="noopener noreferrer">Code</a>}
          {extra.map((l) => (
            <a key={l.href} href={l.href} className="btn btn-line" target="_blank" rel="noopener noreferrer">{l.label}</a>
          ))}
        </div>
      </header>

      {project.image ? (
        <div className="px-5 sm:px-10 lg:px-16" style={{ background: `linear-gradient(${project.accent} 50%, transparent 50%)` }}>
          <Image src={project.image} alt={`${project.name} screenshot`} width={1440} height={900} priority sizes="100vw" className="h-auto w-full" />
        </div>
      ) : (
        project.preview && (
          <div className="preview bg-ink px-5 py-16 text-paper sm:px-10 lg:px-16" aria-hidden="true">
            <div className="mx-auto max-w-5xl"><ProjectPreview kind={project.preview} /></div>
          </div>
        )
      )}

      {project.metrics && (
        <dl className="flex flex-wrap gap-x-16 gap-y-8 px-5 pt-16 sm:px-10 lg:px-16">
          {project.metrics.map((m) => (
            <div key={m.label} className="flex flex-col-reverse">
              <dt className="max-w-[24ch]">{m.label}</dt>
              <dd className="display text-[clamp(2.4rem,5vw,4.5rem)]">
                {m.prefix}
                {m.value.toLocaleString("en-US", { minimumFractionDigits: m.decimals ?? 0, maximumFractionDigits: m.decimals ?? 0, useGrouping: m.value > 9999 || !!m.label.match(/polic|count/i) })}
                {m.suffix}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {project.disclaimer && <p className="max-w-[70ch] px-5 pt-6 sm:px-10 lg:px-16">{project.disclaimer}</p>}

      <div className="max-w-[1500px] space-y-16 px-5 py-20 sm:px-10 lg:px-16">
        <Block title="The problem"><p>{project.problem}</p></Block>
        <Block title="What I built"><p>{project.description}</p><p className="mt-5">{project.solution}</p></Block>
        {project.architecture && (
          <Block title="How it flows">
            <ol className="space-y-3 border-l-4 pl-6" style={{ borderColor: project.accent }}>
              {project.architecture.map((n) => (
                <li key={n.label}><strong>{n.label}</strong><br />{n.detail.replaceAll(" · ", ", ")}</li>
              ))}
            </ol>
          </Block>
        )}
        <Block title="What it does">
          <ul className="list-disc space-y-2 pl-5">{project.features.map((f) => <li key={f.label}>{f.label}</li>)}</ul>
        </Block>
        <Block title="What I learned">
          <div className="space-y-5">{project.details.map((d) => <p key={d}>{d}</p>)}</div>
        </Block>
        <Block title="Built with"><p>{project.technologies.join(", ")}</p></Block>
      </div>

      <Link href={`/work/${next.slug}`} className="block px-5 py-16 sm:px-10 lg:px-16" style={{ backgroundColor: next.accent }}>
        <span className="text-lg">Next project</span>
        <span className="display mt-2 block text-[clamp(2.2rem,5.5vw,5rem)] underline-offset-8 hover:underline">{next.name}</span>
      </Link>
    </article>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_2fr] lg:gap-16">
      <h2 className="text-2xl font-bold">{title}</h2>
      <div className="max-w-[65ch] text-lg leading-relaxed">{children}</div>
    </section>
  );
}
