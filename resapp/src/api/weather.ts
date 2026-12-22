import type { WeatherData } from "../types/types";

interface OpenMeteoResponse {
  current_weather?: {
    temperature: number;
    windspeed: number;
    weathercode: number;
  };
}

const WMO_DESCRIPTIONS_SV: Record<number, string> = {
  0: "Klart",
  1: "Mest klart",
  2: "Halvklart",
  3: "Mulet",
  45: "Dimma",
  48: "Rimfrostdimma",
  51: "Lätt duggregn",
  53: "Måttligt duggregn",
  55: "Tätt duggregn",
  56: "Lätt underkylt duggregn",
  57: "Tätt underkylt duggregn",
  61: "Lätt regn",
  63: "Måttligt regn",
  65: "Kraftigt regn",
  66: "Lätt underkylt regn",
  67: "Kraftigt underkylt regn",
  71: "Lätt snöfall",
  73: "Måttligt snöfall",
  75: "Kraftigt snöfall",
  77: "Snökorn",
  80: "Lätta regnskurar",
  81: "Måttliga regnskurar",
  82: "Kraftiga regnskurar",
  85: "Lätta snöbyar",
  86: "Kraftiga snöbyar",
  95: "Åskväder",
  96: "Åskväder med lätt hagel",
  99: "Åskväder med kraftigt hagel",
};

export function getSwedishWeatherDescription(code: number): string {
  return WMO_DESCRIPTIONS_SV[code] ?? "Okänt väder";
}

export async function fetchWeather(
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<WeatherData | null> {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`,
    { signal }
  );

  if (!res.ok) return null;

  const data = (await res.json()) as OpenMeteoResponse;
  const current = data.current_weather;

  if (!current) return null;

  return {
    temperature: current.temperature,
    windspeed: current.windspeed,
    weathercode: current.weathercode,
    description: getSwedishWeatherDescription(current.weathercode),
  };
}