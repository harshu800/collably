import { ImageResponse } from "next/og";
import type { CreatorPublic } from "@/lib/api/types";
import { publicFileUrl } from "@/lib/api/client";
import { formatDisplayText } from "@/lib/format-text";

export const alt = "Creator media kit on Collably";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const API_BASE =
  (process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://localhost:8000/api/v1").replace(/\/$/, "");

export default async function OpenGraphImage({
  params,
}: {
  params: { slug: string };
}) {
  const response = await fetch(
    `${API_BASE}/creators/by-slug/${encodeURIComponent(params.slug)}`,
    { next: { revalidate: 60 } },
  );
  if (!response.ok) {
    return new ImageResponse(
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff8f5",
          color: "#542d32",
          fontSize: 48,
        }}
      >
        Collably Creator Media Kit
      </div>,
      size,
    );
  }
  const creator = (await response.json()) as CreatorPublic;
  const name = formatDisplayText(creator.display_name) || "Creator";
  const image = creator.avatar_file_id
    ? publicFileUrl(creator.avatar_file_id)
    : null;
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          padding: 64,
          alignItems: "center",
          gap: 48,
          background: "linear-gradient(120deg, #fff8f5 0%, #f8e4de 55%, #eef1e8 100%)",
          color: "#252b25",
          fontFamily: "sans-serif",
        }}
      >
        {image ? (
          <img
            src={image}
            width={280}
            height={280}
            style={{ borderRadius: 140, objectFit: "cover" }}
          />
        ) : null}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 26, color: "#8f4450" }}>Collably Creator Media Kit</div>
          <div style={{ fontSize: 64, fontWeight: 700 }}>{name}</div>
          <div style={{ display: "flex", gap: 12, fontSize: 26 }}>
            {creator.niches.slice(0, 3).map((niche) => (
              <span
                key={niche}
                style={{
                  borderRadius: 24,
                  padding: "8px 18px",
                  background: "rgba(255,255,255,.75)",
                }}
              >
                {formatDisplayText(niche)}
              </span>
            ))}
          </div>
          {creator.is_founding_creator && creator.founding_number ? (
            <div
              style={{
                display: "flex",
                width: "fit-content",
                borderRadius: 24,
                padding: "10px 20px",
                background: "linear-gradient(110deg, #fff1cc, #f9dcd6)",
                color: "#71451e",
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              Founding Creator #{creator.founding_number}
            </div>
          ) : null}
        </div>
      </div>
    ),
    size,
  );
}
