import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <p className="text-sm font-medium text-brand">404</p>
      <h1 className="mt-1 text-xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm muted">That page does not exist or has moved.</p>
      <Link href="/" className="btn-primary mt-6">Back home</Link>
    </div>
  );
}
