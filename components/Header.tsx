"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const bar = "pointer-events-none fixed inset-x-0 top-0 p-3 text-base font-medium sm:p-5";

/** The menu leaves on the way down and returns on the way up. Project pages keep a Back button. */
export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const inside = pathname.startsWith("/work/");
  const trail = useRef<string[]>([]);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    const t = trail.current;
    if (t.at(-2) === pathname) t.pop();
    else if (t.at(-1) !== pathname) t.push(pathname);
  }, [pathname]);

  useEffect(() => {
    let mark = window.scrollY;
    const scroll = () => {
      const y = window.scrollY;
      if (y < 80) { setHide(false); mark = y; }
      else if (y > mark + 8) { setHide(true); mark = y; }
      else if (y < mark - 8) { setHide(false); mark = y; }
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);

  // Only these links glide. A glide set in CSS would also play on Back, from the top of the page.
  useEffect(() => {
    const glide = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
      if (!a || a.pathname !== location.pathname || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const to = document.getElementById(a.hash.slice(1));
      if (!to || a.hash === "#main") return;
      e.preventDefault();
      to.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    // Ahead of Next's own link handling.
    document.addEventListener("click", glide, true);
    return () => document.removeEventListener("click", glide, true);
  }, []);

  return (
    <header>
      {inside && (
        <div className={`${bar} z-[41] flex`}>
          <div className="dock">
            <Link
              href="/#projects"
              className="nav-item gap-1.5"
              onClick={(e) => {
                if (trail.current.length < 2 || e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                router.back();
              }}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="-mt-0.5"><path d="M15 9H3m5-5L3 9l5 5" /></svg>
              Back
            </Link>
          </div>
        </div>
      )}
      <div className={`top ${bar} z-40 flex justify-between`} data-hide={hide || undefined}>
        {inside ? <span /> : <div className="dock"><Link href="/" className="nav-item">Vansh<span className="max-[359px]:hidden">&nbsp;Dave</span></Link></div>}
        <nav aria-label="Main" className="dock">
          <Link href="/#work" className="nav-item">Work</Link>
          <Link href="/#about" className="nav-item">About</Link>
          <Link href="/#contact" className="nav-item">Contact</Link>
        </nav>
      </div>
    </header>
  );
}
