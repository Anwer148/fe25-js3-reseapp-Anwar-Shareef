import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useCountryDetail } from "../hooks/useCountryDetail";

const CountryDetail: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();

  const { country, weather, wiki, images, loading, error, notFound, refetch } =
    useCountryDetail(code);

  if (loading) {
    return (
      <section
        className="min-h-screen flex items-center justify-center p-6"
        aria-busy="true"
        aria-live="polite"
      >
        <div className="text-center">
          <p className="mb-2">Laddar…</p>
          <div className="inline-block w-12 h-12 rounded-full animate-spin border-4 border-yellow-200 border-t-yellow-600" />
        </div>
      </section>
    );
  }

  if (notFound) {
    return (
      <section className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Landet hittades inte</h1>
        <p className="mb-4">
          Det finns inget land med koden &quot;{code}&quot;.
        </p>
        <Link
          to="/"
          className="px-4 py-2 bg-yellow-400 text-black font-medium rounded hover:bg-yellow-300 transition duration-200"
        >
          ← Tillbaka till startsidan
        </Link>
      </section>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        className="min-h-screen flex flex-col items-center justify-center p-6 text-center"
      >
        <p className="text-red-600 mb-4">{error}</p>
        <div className="flex gap-3">
          <button
            type="button"
            className="px-4 py-2 bg-yellow-400 text-black font-medium rounded hover:bg-yellow-300 transition duration-200"
            onClick={refetch}
          >
            Försök igen
          </button>
          <Link
            to="/"
            className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200 transition duration-200"
          >
            ← Tillbaka
          </Link>
        </div>
      </section>
    );
  }

  if (!country) {
    return (
      <section className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Landet hittades inte</h1>
        <Link
          to="/"
          className="px-4 py-2 bg-yellow-400 text-black font-medium rounded hover:bg-yellow-300 transition duration-200"
        >
          ← Tillbaka till startsidan
        </Link>
      </section>
    );
  }

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="mb-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-yellow-200 rounded transition duration-200"
          aria-label="Gå tillbaka"
        >
          ← Tillbaka
        </button>
      </div>

      <article className="flex flex-col md:flex-row gap-6">
        <figure className="w-full md:w-1/3 shrink-0">
          {country.flagUrl ? (
            <img
              src={country.flagUrl}
              alt={`Flagga för ${country.name}`}
              className="w-full h-auto object-contain rounded shadow"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-40 md:h-52 bg-gray-100 rounded flex items-center justify-center text-gray-500">
              Ingen flagga
            </div>
          )}
          <figcaption className="text-sm text-gray-600 mt-2 text-center">
            {country.name}
          </figcaption>
        </figure>

        <section className="flex-1 space-y-3">
          <header>
            <h1 className="text-2xl md:text-3xl font-bold leading-tight">
              {country.name}
            </h1>
            {country.officialName && (
              <p className="italic text-gray-600">{country.officialName}</p>
            )}
          </header>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
            <div>
              <dt className="font-medium">Region</dt>
              <dd className="text-sm">
                {country.region}
                {country.subregion ? ` (${country.subregion})` : ""}
              </dd>
            </div>

            {country.capital && (
              <div>
                <dt className="font-medium">Huvudstad</dt>
                <dd className="text-sm">{country.capital}</dd>
              </div>
            )}

            {typeof country.population === "number" && (
              <div>
                <dt className="font-medium">Befolkning</dt>
                <dd className="text-sm">
                  {country.population.toLocaleString()}
                </dd>
              </div>
            )}

            <div>
              <dt className="font-medium">Språk</dt>
              <dd className="text-sm">
                {country.languages.length > 0
                  ? country.languages.join(", ")
                  : "N/A"}
              </dd>
            </div>

            <div>
              <dt className="font-medium">Valuta</dt>
              <dd className="text-sm">
                {country.currency.length > 0
                  ? country.currency.join(", ")
                  : "N/A"}
              </dd>
            </div>
          </dl>
        </section>
      </article>

      {weather && (
        <section
          aria-labelledby="weather-heading"
          className="mt-6 p-4 rounded shadow bg-white"
        >
          <h2 id="weather-heading" className="text-lg font-semibold mb-2">
            Aktuellt väder
          </h2>
          <p className="text-sm">
            Beskrivning: <strong>{weather.description}</strong>
          </p>
          <p className="text-sm">
            Temperatur: <strong>{weather.temperature}°C</strong>
          </p>
          <p className="text-sm">
            Vind: <strong>{weather.windspeed} km/h</strong>
          </p>
        </section>
      )}

      <section aria-labelledby="gallery-heading" className="mt-6">
        <h2 id="gallery-heading" className="sr-only">
          Bilder från landet
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((img) => (
            <figure key={img.url} className="overflow-hidden rounded shadow">
              <img
                src={img.url}
                alt={img.alt}
                className="w-full h-44 object-cover"
                loading="lazy"
              />
            </figure>
          ))}
        </div>
      </section>

      {wiki && (
        <article
          aria-labelledby="about-heading"
          className="mt-6 p-4 bg-white rounded shadow"
        >
          <h2 id="about-heading" className="text-lg font-semibold mb-2">
            Om {country.name}
          </h2>
          <p className="text-sm leading-relaxed">{wiki.extract}</p>
          <a
            href={wiki.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-3 text-sm text-yellow-600 underline"
          >
            Läs mer på Wikipedia
          </a>
        </article>
      )}
    </div>
  );
};

export default CountryDetail;