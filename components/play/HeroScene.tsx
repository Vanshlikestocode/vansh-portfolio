import { heroScene, sceneProps } from "@/data/scenes";

/** The opening: the hand waves hello. */
export function HeroScene() {
  return (
    <section {...sceneProps(heroScene)} data-wave="" className="scene">
      <div className="scene-text">
        <h1 className="display text-[clamp(2.3rem,5vw,5.6rem)]">I build apps for everything from canteen queues to Formula&nbsp;1.</h1>
        <p className="mt-5 max-w-[40ch] text-balance text-lg leading-snug sm:text-xl">
          I&apos;m Vansh Dave, an AI student in Mumbai. You can try most of these projects right in your browser.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#work" className="btn btn-solid">See my projects</a>
        </div>
      </div>
    </section>
  );
}
