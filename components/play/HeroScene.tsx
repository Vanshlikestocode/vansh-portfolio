import { heroScene, sceneProps } from "@/data/scenes";

/** The opening: the name in chrome, with who and what underneath. */
export function HeroScene() {
  return (
    <section {...sceneProps(heroScene)} className="scene scene-name">
      <div className="scene-text">
        <h1 className="name display">Vansh Dave</h1>
        <p className="display text-[clamp(1.75rem,3.1vw,3.4rem)]">AI engineer and <span className="whitespace-nowrap">full-stack</span> developer</p>
        <div className="mt-4 lg:mt-0">
          <p className="max-w-[36ch] text-lg leading-snug sm:text-xl">I train models, build the apps around them and put them online. Based in Mumbai.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="#work" className="btn btn-solid">See my work</a>
            <a href="#contact" className="btn btn-line">Contact</a>
          </div>
        </div>
      </div>
    </section>
  );
}
