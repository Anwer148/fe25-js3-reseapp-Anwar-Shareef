import { useCallback, useEffect, useState } from "react";
import { CountryNotFoundError, fetchCountryByCode } from "../api/countries";
import { fetchWeather } from "../api/weather";
import { fetchWikiSummary } from "../api/wikipedia";
import type {
  CountryData,
  CountryImage,
  WeatherData,
  WikiData,
} from "../types/types";

const placeholderImages: CountryImage[] = [
  { url: "https://picsum.photos/400/300?random=1", alt: "Bild 1" },
  { url: "https://picsum.photos/400/300?random=2", alt: "Bild 2" },
  { url: "https://picsum.photos/400/300?random=3", alt: "Bild 3" },
];

export function useCountryDetail(code: string | undefined) {
  const [country, setCountry] = useState<CountryData | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [wiki, setWiki] = useState<WikiData | null>(null);
  const [images, setImages] = useState<CountryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const refetch = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!code) {
      setCountry(null);
      setNotFound(true);
      setError("");
      setLoading(false);
      return;
    }

    let isActive = true;
    const controller = new AbortController();

    const loadCountryDetail = async () => {
      try {
        setLoading(true);
        setError("");
        setNotFound(false);
        setCountry(null);
        setWeather(null);
        setWiki(null);

        const countryData = await fetchCountryByCode(code, controller.signal);
        if (!isActive) return;

        setCountry(countryData);
        setImages(placeholderImages);

        const [weatherResult, wikiResult] = await Promise.allSettled([
          countryData.latlng && countryData.latlng.length === 2
            ? fetchWeather(
                countryData.latlng[0],
                countryData.latlng[1],
                controller.signal
              )
            : Promise.resolve(null),
          fetchWikiSummary(countryData.name, controller.signal),
        ]);

        if (!isActive) return;

        if (weatherResult.status === "fulfilled" && weatherResult.value) {
          setWeather(weatherResult.value);
        }
        if (wikiResult.status === "fulfilled" && wikiResult.value) {
          setWiki(wikiResult.value);
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!isActive) return;

        if (err instanceof CountryNotFoundError) {
          setNotFound(true);
        } else {
          setError("Kunde inte hämta landets information. Försök igen.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadCountryDetail();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [code, retryCount]);

  return { country, weather, wiki, images, loading, error, notFound, refetch };
}