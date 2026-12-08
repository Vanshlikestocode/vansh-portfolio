import type { Metadata, Viewport } from "next";
import { Anek_Latin, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { Feedback } from "@/components/play/Feedback";
import { Beads } from "@/components/story/Beads";
import { site } from "@/data/site";
import "./globals.css";

const sans = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anek", display: "swap" });

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | Vansh Dave` },
  description: site.description,
  applicationName: "Vansh Dave",
  authors: [{ name: site.name, url: site.links.github ?? undefined }],
  creator: site.name,
  keywords: [
    "Vansh Apurva Dave",
    "Vansh Dave",
    "AI engineer",
    "product builder",
    "full-stack developer",
    "machine learning",
    "FastAPI",
    "Flutter",
    "Next.js",
    "portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Vansh Dave",
    title: site.title,
    description: site.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#0a0612",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: "V",
  url: site.url,
  jobTitle: "AI Engineer & Product Builder",
  affiliation: { "@type": "CollegeOrUniversity", name: site.education.school },
  sameAs: [site.links.github, site.links.linkedin].filter(Boolean),
  knowsAbout: ["Artificial Intelligence", "Machine Learning", "Full-Stack Development", "AI Agents", "Data Analytics"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </head>
      <body>
        <a href="#main" className="btn btn-solid fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
          Skip to content
        </a>
        <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-between p-3 text-base font-medium sm:p-5">
          <div className="dock"><Link href="/" className="nav-item">Vansh<span className="max-[359px]:hidden">&nbsp;Dave</span></Link></div>
          <nav aria-label="Main" className="dock">
            <Link href="/#work" className="nav-item">Work</Link>
            <Link href="/#about" className="nav-item">About</Link>
            <Link href="/#contact" className="nav-item">Contact</Link>
            <Feedback />
          </nav>
        </header>
        <Beads />
        <main id="main" tabIndex={-1} className="relative outline-none">{children}</main>
      </body>
    </html>
  );
}
