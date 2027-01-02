"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="page max-w-2xl py-16 text-center">
      <h1 className="font-display text-4xl text-leaf-dark">Something went wrong</h1>
      <p className="mb-6 mt-3 text-lg">The page couldn&apos;t be loaded. Please try again in a minute.</p>
      <button type="button" onClick={reset} className="button">
        Try again
      </button>
    </div>
  );
}
