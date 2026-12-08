import Link from "next/link";
import { Handshake, UserRound } from "lucide-react";

export default function CreatorOverviewPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-5 sm:p-8">
      <div>
        <p className="text-sm font-semibold text-rose-deep">Creator workspace</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">Overview</h1>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        <Link href="/creator/profile" className="rounded-2xl border border-line bg-white p-6 shadow-soft hover:border-rose-deep">
          <UserRound className="text-rose-deep" size={22} />
          <h2 className="mt-4 text-lg font-semibold text-ink">Your profile</h2>
          <p className="mt-2 text-sm text-muted">Keep your portfolio and availability up to date.</p>
        </Link>
        <Link href="/creator/collaborations" className="rounded-2xl border border-line bg-white p-6 shadow-soft hover:border-rose-deep">
          <Handshake className="text-rose-deep" size={22} />
          <h2 className="mt-4 text-lg font-semibold text-ink">Collaborations</h2>
          <p className="mt-2 text-sm text-muted">Review agreements, deliverables, funding, and progress.</p>
        </Link>
      </section>
    </main>
  );
}
