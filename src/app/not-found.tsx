import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page max-w-2xl py-16 text-center">
      <h1 className="font-display text-4xl text-leaf-dark">That page isn&apos;t in the cookbook</h1>
      <p className="mb-6 mt-3 text-lg">The recipe may have been deleted, or the link may be wrong.</p>
      <Link href="/recipe-index" className="button">
        See all recipes
      </Link>
    </div>
  );
}
