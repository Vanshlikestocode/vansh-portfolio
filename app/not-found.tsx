import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-svh flex-col items-start justify-center px-5 sm:px-10 lg:px-16">
      <h1 className="display text-[clamp(2.6rem,8vw,7rem)]">Page not found</h1>
      <p className="mt-5 text-xl">There&apos;s nothing at this address.</p>
      <Link href="/" className="btn btn-solid mt-8">Go to the home page</Link>
    </section>
  );
}
