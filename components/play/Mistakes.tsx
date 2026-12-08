"use client";

import { useState } from "react";

/** What the doodle model mixes up: a row for each drawing, a column for each thing it said. */
export function Mistakes({ names, counts }: { names: string[]; counts: number[][] }) {
  const worst = counts
    .flatMap((row, was) => row.map((n, said) => ({ was, said, n })))
    .filter((m) => m.was !== m.said)
    .sort((a, b) => b.n - a.n)
    .slice(0, 5);
  // The grid only has room for a dozen: the ones mixed up most, and then whatever comes first.
  const shown = [...new Set([...worst.flatMap((m) => [m.was, m.said]), ...names.keys()])].slice(0, 12);
  const [pick, setPick] = useState(worst[0]);
  const top = worst[0].n;
  const total = counts.flat().reduce((a, b) => a + b, 0);
  const wrong = total - counts.reduce((a, row, i) => a + row[i], 0);
  const each = counts[pick.was].reduce((a, b) => a + b, 0);

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
      <div>
        <h2 className="display max-w-[14ch] text-[clamp(2.2rem,4.6vw,4.6rem)]">What the drawing AI gets wrong</h2>
        <p className="mt-4 max-w-[44ch] text-lg leading-snug sm:text-xl">
          I tested it on {total.toLocaleString("en")} drawings it had never seen. It got {wrong.toLocaleString("en")} wrong. These are the mix-ups it makes most.
        </p>
        <div className="mt-6 flex flex-col items-start gap-2">
          {worst.map((m) => (
            <button key={`${m.was}-${m.said}`} type="button" className="chip" aria-pressed={m.was === pick.was && m.said === pick.said} onClick={() => setPick(m)}>
              {names[m.was]} taken for {names[m.said].toLowerCase()}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="min-h-[3em] text-lg font-semibold leading-snug" aria-live="polite">
          {pick.was === pick.said
            ? `${names[pick.was]}: ${pick.n.toLocaleString("en")} of ${each.toLocaleString("en")} right.`
            : `${names[pick.was]} taken for ${names[pick.said].toLowerCase()}: ${pick.n} of ${each.toLocaleString("en")} times.`}
        </p>
        <div className="mixups" role="img" aria-label={`A grid of what was drawn against what the model said. The biggest mix-up is ${names[worst[0].was]} taken for ${names[worst[0].said]}, ${top} times.`}>
          {shown.map((was, y) => [
            <span key={was} className="mixups-name" data-on={was === pick.was ? "" : undefined}>{names[was]}</span>,
            ...shown.map((said, x) => ({ said, x, n: counts[was][said] })).map(({ said, x, n }) => (
              <i
                key={`${was}-${said}`}
                data-on={was === pick.was && said === pick.said ? "" : undefined}
                data-right={was === said ? "" : undefined}
                style={{ "--v": was === said ? 0 : n / top, "--i": x + y } as React.CSSProperties}
                onPointerEnter={() => setPick({ was, said, n })}
                onPointerDown={() => setPick({ was, said, n })}
              />
            )),
          ])}
          <span />
          {shown.map((said) => <b key={said} data-on={said === pick.said ? "" : undefined}>{names[said]}</b>)}
        </div>
        <p className="mt-3 text-base">Down: what was drawn. Across: what the AI said. Brighter means more mistakes.</p>
      </div>
    </div>
  );
}
