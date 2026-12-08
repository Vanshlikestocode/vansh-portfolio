import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-svh flex-col items-start justify-center bg-marigold px-5 sm:px-10 lg:px-16">
      <h1 className="display text-[clamp(2.6rem,8vw,7rem)]">Nothing here.</h1>
      <p className="mt-5 text-xl">That page doesn&apos;t exist.</p>
      <Link href="/" className="btn btn-solid mt-8">Go to the home page</Link>
    </section>
  );
}
