const RAILWAY_CREATORS_URL =
  "https://collablyy-production.up.railway.app/api/v1/creators?page=1&page_size=6";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const upstream = await fetch(RAILWAY_CREATORS_URL, { cache: "no-store" });
    const body = await upstream.text();

    return new Response(body, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (error) {
    console.error("Failed to fetch public creator profiles from Railway.", error);
    return Response.json(
      { detail: "Could not load public creator profiles from Railway." },
      { status: 502 },
    );
  }
}
