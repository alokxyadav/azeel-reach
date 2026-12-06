"use client";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-sm muted">The page hit an unexpected error. Your saved data is safe.{error.digest ? ` Reference: ${error.digest}` : ""}</p>
      <button className="btn-primary mt-6" onClick={reset}>Try again</button>
    </div>
  );
}
