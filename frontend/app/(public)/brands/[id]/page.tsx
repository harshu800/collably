"use client";

import { ArrowUpRight, Globe2, Instagram } from "lucide-react";
import { usePublicBrand } from "@/lib/api/queries";
import { ApiError, publicFileUrl } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/states/EmptyState";
import { ErrorState } from "@/components/states/ErrorState";
import { LoadingState } from "@/components/states/LoadingState";
import { formatDisplayText } from "@/lib/format-text";

function socialUrl(platform: string, value: string): string | null {
  if (/^https?:\/\//i.test(value)) return value;
  if (platform.toLowerCase() === "instagram") {
    return `https://www.instagram.com/${encodeURIComponent(value.replace(/^@+/, ""))}`;
  }
  return null;
}

export default function BrandPublicProfilePage({
  params,
}: {
  params: { id: string };
}) {
  const query = usePublicBrand(params.id);

  if (query.isLoading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <LoadingState label="Loading brand" />
      </main>
    );
  }
  if (query.isError) {
    if (query.error instanceof ApiError && query.error.status === 404) {
      return (
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <EmptyState
            title="Profile not public yet"
            description="This brand profile is not available to the public yet. The brand can add company details and save them in Profile."
          />
        </main>
      );
    }
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <ErrorState
          description="This brand profile could not be loaded."
          onRetry={() => query.refetch()}
        />
      </main>
    );
  }
  const brand = query.data;
  if (!brand) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <EmptyState
          title="Not found"
          description="This brand profile is not public."
        />
      </main>
    );
  }

  const name = formatDisplayText(brand.company_name) || "Brand";
  const location = [brand.city, brand.state]
    .map(formatDisplayText)
    .filter(Boolean)
    .join(", ");
  const socials = brand.social_handles ?? [];

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-soft">
        <div className="relative h-40 overflow-hidden bg-[linear-gradient(115deg,#E8A7A0_0%,#F5D9D3_44%,#E9EEE6_100%)] sm:h-56">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/35" />
          <div className="absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-[#FCE9E2]/50" />
        </div>
        <div className="relative flex flex-col gap-5 px-5 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div className="-mt-12 flex min-w-0 items-end gap-4 sm:-mt-14">
            <Avatar
              initials={name.slice(0, 1)}
              imageUrl={brand.logo_file_id ? publicFileUrl(brand.logo_file_id) : null}
              alt={`${name} logo`}
              className="h-24 w-24 rounded-2xl border-4 border-white text-xl shadow-card sm:h-28 sm:w-28"
            />
            <div className="min-w-0 pb-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">
                Brand profile
              </p>
              <h1 className="mt-1 truncate font-display text-3xl font-semibold text-ink sm:text-4xl">
                {name}
              </h1>
              <p className="mt-1 text-sm text-muted">
                {[brand.industry ? formatDisplayText(brand.industry) : "", location]
                  .filter(Boolean)
                  .join(" · ") || "Beauty brand"}
              </p>
            </div>
          </div>
          {brand.website ? (
            <a
              href={brand.website}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white hover:bg-[#a44754] sm:self-center"
            >
              Visit website <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <h2 className="font-display text-xl font-semibold text-ink">Our story</h2>
            {brand.description ? (
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-ink-soft">
                {brand.description}
              </p>
            ) : (
              <p className="mt-3 text-sm leading-6 text-muted">
                This brand has not added an introduction yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h2 className="font-display text-lg font-semibold text-ink">Connect</h2>
            {brand.website ? (
              <a
                href={brand.website}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-3 flex min-h-11 items-center gap-2 text-sm font-semibold text-rose-deep hover:underline"
              >
                <Globe2 size={16} aria-hidden="true" />
                <span className="truncate">{brand.website}</span>
              </a>
            ) : null}
            {socials.length ? (
              <ul className="mt-2 flex flex-col gap-2">
                {socials.map((social, index) => {
                  const href = socialUrl(social.platform, social.handle);
                  return (
                    <li
                      key={`${social.platform}-${index}`}
                      className="flex items-center justify-between gap-2 rounded-xl bg-cream px-3 py-2.5"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {social.platform.toLowerCase() === "instagram" ? (
                          <Instagram size={16} className="shrink-0 text-rose-deep" aria-hidden="true" />
                        ) : (
                          <Globe2 size={16} className="shrink-0 text-rose-deep" aria-hidden="true" />
                        )}
                        {href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="truncate text-sm font-semibold text-ink hover:text-rose-deep"
                          >
                            {social.handle}
                          </a>
                        ) : (
                          <span className="truncate text-sm font-semibold text-ink">
                            {social.handle}
                          </span>
                        )}
                      </span>
                      {social.unverified ? (
                        <Badge tone="warning" className="shrink-0">Unverified</Badge>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {!brand.website && socials.length === 0 ? (
              <p className="mt-3 text-sm leading-6 text-muted">
                No external links have been added to this profile.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
