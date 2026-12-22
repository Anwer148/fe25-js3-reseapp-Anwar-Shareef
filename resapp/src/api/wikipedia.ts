import type { WikiData } from "../types/types";

interface WikiSummaryResponse {
  extract?: string;
  content_urls?: {
    desktop?: {
      page?: string;
    };
  };
}

export async function fetchWikiSummary(
  countryName: string,
  signal?: AbortSignal
): Promise<WikiData | null> {
  const res = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      countryName
    )}`,
    { signal }
  );

  if (!res.ok) return null;

  const data = (await res.json()) as WikiSummaryResponse;

  return {
    extract: data.extract ?? "",
    url:
      data.content_urls?.desktop?.page ??
      `https://en.wikipedia.org/wiki/${encodeURIComponent(countryName)}`,
  };
}