import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, MapPin, Play } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { FoundingBadge } from "@/components/ui/FoundingBadge";
import type { CreatorPublic } from "@/lib/api/types";
import { publicFileUrl } from "@/lib/api/client";
import { formatDisplayText } from "@/lib/format-text";
import { formatINR } from "@/lib/money";

const API_BASE =
  (process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://localhost:8000/api/v1").replace(/\/$/, "");

async function getMediaKit(slug: string): Promise<CreatorPublic | null> {
  const response = await fetch(
    `${API_BASE}/creators/by-slug/${encodeURIComponent(slug)}`,
    { next: { revalidate: 60 } },
  );
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Could not load creator media kit (${response.status}).`);
  }
  return (await response.json()) as CreatorPublic;
}

function displayName(profile: CreatorPublic) {
  return formatDisplayText(profile.display_name) || "Creator";
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const profile = await getMediaKit(params.slug);
  if (!profile) {
    return {
      title: "Creator media kit | Collably",
      robots: { index: false, follow: false },
    };
  }
  const name = displayName(profile);
  const title = `${name} | UGC Creator on Collably`;
  const description =
    profile.bio?.trim() || `${name} is a creator on Collably.`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      images: [`/c/${encodeURIComponent(params.slug)}/opengraph-image`],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/c/${encodeURIComponent(params.slug)}/opengraph-image`],
    },
  };
}

function socialUrl(handle: string) {
  if (/^https?:\/\//i.test(handle)) return handle;
  return `https://www.instagram.com/${encodeURIComponent(handle.replace(/^@+/, ""))}`;
}

export default async function CreatorMediaKitPage({
  params,
}: {
  params: { slug: string };
}) {
  const creator = await getMediaKit(params.slug);
  if (!creator) notFound();

  const name = displayName(creator);
  const location = [creator.city, creator.state]
    .map(formatDisplayText)
    .filter(Boolean)
    .join(", ");
  const instagram = creator.social_handles.find(
    (social) => social.platform.toLowerCase() === "instagram",
  );

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-10">
      <section className="overflow-hidden rounded-[26px] border border-line bg-white shadow-soft">
        <div className="relative h-36 overflow-hidden bg-[linear-gradient(115deg,#E8A7A0_0%,#F5D9D3_44%,#E9EEE6_100%)] sm:h-52">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/35" />
          <div className="absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-[#FCE9E2]/50" />
        </div>
        <div className="relative flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div className="-mt-12 flex min-w-0 items-end gap-4 sm:-mt-14">
            <Avatar
              initials={name.slice(0, 1)}
              imageUrl={
                creator.avatar_file_id
                  ? publicFileUrl(creator.avatar_file_id)
                  : null
              }
              alt={`${name} profile photo`}
              className="h-24 w-24 border-4 border-white text-xl shadow-card sm:h-28 sm:w-28"
            />
            <div className="min-w-0 pb-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">
                Creator media kit
              </p>
              <h1 className="mt-1 truncate font-display text-3xl font-semibold text-ink sm:text-4xl">
                {name}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <MapPin size={15} aria-hidden="true" />
                {location || "Location not listed"}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            {creator.is_founding_creator && creator.founding_number ? (
              <FoundingBadge number={creator.founding_number} size="md" />
            ) : null}
            {creator.starting_rate_paise != null ? (
              <div className="rounded-2xl bg-cream px-4 py-3">
                <p className="text-xs text-muted">Starting at</p>
                <p className="font-display text-xl font-semibold text-ink">
                  {formatINR(creator.starting_rate_paise)}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <h2 className="font-display text-xl font-semibold text-ink">About me</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-ink-soft">
                {creator.bio}
              </p>
            </CardContent>
          </Card>
          <section aria-labelledby="public-portfolio-heading">
            <h2
              id="public-portfolio-heading"
              className="mb-3 font-display text-2xl font-semibold text-ink"
            >
              Selected work
            </h2>
            {creator.portfolio_links.length ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {creator.portfolio_links.map((item, index) => (
                  <li key={`${item.url}-${index}`}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="group flex min-h-32 flex-col justify-between rounded-2xl border border-line bg-white p-4 shadow-soft transition hover:shadow-lift"
                    >
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-wash text-rose-deep">
                        <Play size={17} aria-hidden="true" />
                      </span>
                      <span className="mt-4 flex items-center justify-between gap-2">
                        <span className="line-clamp-2 text-sm font-semibold text-ink">
                          {item.label}
                        </span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <Card>
                <CardContent className="p-5 text-sm text-muted">
                  No portfolio links have been shared yet.
                </CardContent>
              </Card>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-5">
          <Card>
            <CardContent className="p-5">
              <h2 className="font-display text-lg font-semibold text-ink">
                Creator details
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {creator.does_ugc ? <Badge>UGC creator</Badge> : null}
                {creator.does_influencer ? <Badge>Influencer</Badge> : null}
                {creator.niches.map((niche) => (
                  <Badge key={niche}>{formatDisplayText(niche)}</Badge>
                ))}
              </div>
              {creator.content_types.length ? (
                <p className="mt-4 text-sm leading-6 text-ink-soft">
                  {creator.content_types.map(formatDisplayText).join(" · ")}
                </p>
              ) : null}
              <div className="mt-4 border-t border-line pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Languages
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  {creator.languages.map(formatDisplayText).join(", ")}
                </p>
              </div>
            </CardContent>
          </Card>
          {instagram ? (
            <Card>
              <CardContent className="p-5">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Instagram
                </h2>
                <a
                  href={socialUrl(instagram.handle)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-rose-deep hover:underline"
                >
                  {instagram.handle}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </CardContent>
            </Card>
          ) : null}
          <Link
            href={`/sign-in?next=${encodeURIComponent(`/creators/${creator.id}`)}`}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-rose-deep px-5 text-sm font-semibold text-white hover:bg-[#a44754]"
          >
            Work with {name}
          </Link>
        </aside>
      </div>
    </main>
  );
}
