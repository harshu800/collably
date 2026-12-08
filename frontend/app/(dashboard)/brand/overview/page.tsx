import Link from "next/link";
import { Handshake, UsersRound } from "lucide-react";

export default function BrandOverviewPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-5 sm:p-8">
      <div>
        <p className="text-sm font-semibold text-rose-deep">Brand workspace</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">Overview</h1>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        <Link href="/brand/creators" className="rounded-2xl border border-line bg-white p-6 shadow-soft hover:border-rose-deep">
          <UsersRound className="text-rose-deep" size={22} />
          <h2 className="mt-4 text-lg font-semibold text-ink">Discover creators</h2>
          <p className="mt-2 text-sm text-muted">Browse public creator profiles and start a collaboration.</p>
        </Link>
        <Link href="/brand/collaborations" className="rounded-2xl border border-line bg-white p-6 shadow-soft hover:border-rose-deep">
          <Handshake className="text-rose-deep" size={22} />
          <h2 className="mt-4 text-lg font-semibold text-ink">Collaborations</h2>
          <p className="mt-2 text-sm text-muted">Manage agreements, deliverables, funding, and progress.</p>
        </Link>
      </section>
    </main>
  );
}
