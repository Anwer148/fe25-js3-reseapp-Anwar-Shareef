import type { CountryData } from "../types/types";

const BASE_URL = "https://api.restcountries.com/countries/v5";

export class CountryNotFoundError extends Error {
  constructor(message = "Landet hittades inte") {
    super(message);
    this.name = "CountryNotFoundError";
  }
}

interface RawCoordinates {
  lat?: number;
  lng?: number;
}

interface RawCapital {
  name?: string;
  coordinates?: RawCoordinates;
}

interface RawLanguage {
  name?: string;
}

interface RawCurrency {
  code?: string;
  name?: string;
}

interface RawCountry {
  names?: { common?: string; official?: string };
  name?: { common?: string; official?: string };
  region?: string;
  subregion?: string;
  capitals?: RawCapital[];
  capital?: string[];
  population?: number;
  coordinates?: RawCoordinates;
  capitalInfo?: { latlng?: [number, number] };
  latlng?: [number, number];
  flag?: { url_png?: string; url_svg?: string };
  flags?: { png?: string; svg?: string };
  codes?: { alpha_3?: string; alpha_2?: string };
  cca3?: string;
  languages?: Array<RawLanguage | string> | Record<string, string>;
  currencies?: Array<RawCurrency | string> | Record<string, unknown>;
}

function getAuthHeaders(): HeadersInit {
  const apiKey = import.meta.env.VITE_REST_COUNTRIES_API_KEY;
  if (!apiKey) {
    throw new Error("Saknar VITE_REST_COUNTRIES_API_KEY i .env");
  }
  return {
    Authorization: `Bearer ${apiKey}`,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRawCountry(value: unknown): value is RawCountry {
  if (!isRecord(value)) return false;
  const names = isRecord(value.names) ? value.names : undefined;
  const name = isRecord(value.name) ? value.name : undefined;
  return typeof names?.common === "string" || typeof name?.common === "string";
}

function extractCountryList(raw: unknown): RawCountry[] {
  if (Array.isArray(raw)) {
    return raw.filter(isRawCountry);
  }
  if (!isRecord(raw)) return [];

  const payload = "data" in raw ? raw.data : raw;

  if (Array.isArray(payload)) {
    return payload.filter(isRawCountry);
  }
  if (!isRecord(payload)) return [];

  const nestedArray = Object.values(payload).find(Array.isArray);
  if (nestedArray) {
    return nestedArray.filter(isRawCountry);
  }

  return isRawCountry(payload) ? [payload] : [];
}

function hasMorePages(raw: unknown): boolean {
  if (!isRecord(raw) || !isRecord(raw.data) || !isRecord(raw.data.meta)) {
    return false;
  }
  return raw.data.meta.more === true;
}

function mapRawCountry(c: RawCountry): CountryData {
  const languages: string[] = Array.isArray(c.languages)
    ? c.languages
        .map((l) => (typeof l === "string" ? l : l.name ?? ""))
        .filter(Boolean)
    : c.languages
    ? Object.values(c.languages)
    : [];

  const currency: string[] = Array.isArray(c.currencies)
    ? c.currencies
        .map((cur) => (typeof cur === "string" ? cur : cur.code ?? cur.name ?? ""))
        .filter(Boolean)
    : c.currencies
    ? Object.keys(c.currencies)
    : [];

  const coords = c.capitals?.[0]?.coordinates ?? c.coordinates;
  const latlng: [number, number] | undefined =
    coords && typeof coords.lat === "number" && typeof coords.lng === "number"
      ? [coords.lat, coords.lng]
      : c.capitalInfo?.latlng ?? c.latlng;

  return {
    name: c.names?.common ?? c.name?.common ?? "",
    officialName: c.names?.official ?? c.name?.official,
    region: c.region ?? "Okänt",
    subregion: c.subregion,
    capital: c.capitals?.[0]?.name ?? c.capital?.[0],
    population: c.population,
    languages,
    currency,
    flagUrl: c.flag?.url_png ?? c.flag?.url_svg ?? c.flags?.png ?? c.flags?.svg,
    latlng,
    cca3: c.codes?.alpha_3 ?? c.cca3 ?? "",
  };
}

export async function fetchAllCountries(
  signal?: AbortSignal
): Promise<CountryData[]> {
  const allData: RawCountry[] = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const res = await fetch(`${BASE_URL}?limit=${limit}&offset=${offset}`, {
      headers: getAuthHeaders(),
      signal,
    });

    if (!res.ok) {
      throw new Error(`Kunde inte hämta länder (${res.status})`);
    }

    const raw: unknown = await res.json();
    const pageItems = extractCountryList(raw);
    allData.push(...pageItems);

    if (!hasMorePages(raw) || pageItems.length === 0) {
      break;
    }
    offset += limit;
  }

  return allData.map(mapRawCountry).filter((c) => Boolean(c.name && c.cca3));
}

export async function fetchCountryByCode(
  code: string,
  signal?: AbortSignal
): Promise<CountryData> {
  const trimmedCode = code.trim();
  if (!trimmedCode || (trimmedCode.length !== 2 && trimmedCode.length !== 3)) {
    throw new CountryNotFoundError();
  }

  const codeField =
    trimmedCode.length === 2 ? "codes.alpha_2" : "codes.alpha_3";

  const res = await fetch(
    `${BASE_URL}/${codeField}/${encodeURIComponent(trimmedCode)}`,
    {
      headers: getAuthHeaders(),
      signal,
    }
  );

  if (res.status === 404 || res.status === 400) {
    throw new CountryNotFoundError();
  }

  if (!res.ok) {
    throw new Error(`Kunde inte hämta land (${res.status})`);
  }

  const raw: unknown = await res.json();
  const list = extractCountryList(raw);
  const first = list[0];

  if (!first) {
    throw new CountryNotFoundError();
  }

  return mapRawCountry(first);
}