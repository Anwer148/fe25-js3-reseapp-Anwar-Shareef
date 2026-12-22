import React from "react";
import { useSearchParams } from "react-router-dom";
import CountryCard from "../components/CountryCard";
import { useCountries } from "../hooks/useCountries";

const regions = [
  "All",
  "Africa",
  "Americas",
  "Asia",
  "Europe",
  "Oceania",
  "Antarctic",
];

const Home: React.FC = () => {
  const { countries, loading, error, refetch } = useCountries();

  const pageSize = 12;
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("query") || "";
  const region = searchParams.get("region") || "All";
  const page = Number(searchParams.get("page") || 1);

  const filtered = countries.filter((c) => {
    const matchRegion = region === "All" || c.region === region;
    const matchQuery = c.name.toLowerCase().includes(query.toLowerCase());
    return matchRegion && matchQuery;
  });

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleRegionChange = (r: string) => {
    setSearchParams({ query, region: r, page: "1" });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchParams({ query: e.target.value, region, page: "1" });
  };

  if (loading) return <p className="p-4">Laddar...</p>;

  if (error) {
    return (
      <section
        role="alert"
        className="p-6 flex flex-col items-center justify-center text-center gap-4"
      >
        <p className="text-red-500">{error}</p>
        <button
          type="button"
          onClick={refetch}
          className="px-4 py-2 bg-yellow-400 text-black font-medium rounded hover:bg-yellow-300 transition duration-200"
        >
          Försök igen
        </button>
      </section>
    );
  }

  return (
    <div className="grow p-4 max-w-7xl mx-auto flex flex-col justify-center items-center gap-4">
      <input
        type="text"
        placeholder="Sök land..."
        value={query}
        onChange={handleSearchChange}
        className="mb-4 p-2 border rounded w-full sm:w-1/2"
        aria-label="Sök land"
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {regions.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={region === r}
            onClick={() => handleRegionChange(r)}
            className={`px-4 py-2 rounded ${
              region === r
                ? "bg-yellow-300 text-black font-medium"
                : "bg-white hover:bg-gray-200 transition duration-200"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {paginated.length === 0 ? (
        <p>Inga länder matchar dina kriterier.</p>
      ) : (
        <div className="justify-center grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {paginated.map((country) => (
            <CountryCard key={country.cca3} country={country} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-wrap justify-center items-center gap-2 mt-4">
          <button
            type="button"
            onClick={() =>
              setSearchParams({ query, region, page: String(page - 1) })
            }
            disabled={page === 1}
            className="px-3 py-1 border shadow-md bg-white rounded disabled:opacity-50"
          >
            Föregående
          </button>

          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              type="button"
              onClick={() =>
                setSearchParams({ query, region, page: String(i + 1) })
              }
              className={`px-3 py-1 rounded ${
                page === i + 1
                  ? "bg-yellow-300 text-black font-medium"
                  : "bg-white hover:bg-gray-200 border shadow-md transition duration-200"
              }`}
            >
              {i + 1}
            </button>
          ))}

          <button
            type="button"
            onClick={() =>
              setSearchParams({ query, region, page: String(page + 1) })
            }
            disabled={page === totalPages}
            className="px-3 py-1 bg-white rounded disabled:opacity-50"
          >
            Nästa
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;