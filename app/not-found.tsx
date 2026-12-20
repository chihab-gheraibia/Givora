import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-3xl bg-mint/10 text-mint">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </span>
      <p className="eyebrow mt-8">404 · Off the map</p>
      <h1 className="section-title mt-4">This page took a different route.</h1>
      <p className="prose-lead mt-5 max-w-xl">
        The link may be old, or the page may not exist yet. Everything important is one click away.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn btn-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Givora
        </Link>
        <Link href="/help" className="btn btn-ghost">Visit the help centre</Link>
      </div>
    </div>
  );
}
