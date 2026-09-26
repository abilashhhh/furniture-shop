import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Logo />
      <p className="mt-12 font-serif text-8xl text-wood-light">404</p>
      <h1 className="heading mt-4 text-3xl">We couldn&apos;t find that page</h1>
      <p className="mt-2 max-w-sm text-muted">It may have moved, or the piece is no longer in our collection.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn btn-outline">
          Home
        </Link>
        <Link href="/shop" className="btn btn-primary">
          Browse the shop
        </Link>
      </div>
    </div>
  );
}
