const express = require("express");
const fs = require("node:fs");
const path = require("node:path");

const app = express();
app.disable("x-powered-by");

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.OMDB_API_KEY;
const MAX_METADATA = Number(process.env.MAX_METADATA_PER_REQUEST || 25);
const DB_FILE = path.join(__dirname, "data", "movies-by-year.json");
const CACHE_FILE = path.join(__dirname, "data", "omdb-cache.json");

if (!fs.existsSync(DB_FILE)) {
  console.error("Movie database not found. Run: npm run build:data");
  process.exit(1);
}

const moviesByYear = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
let metadataCache = {};
try {
  metadataCache = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));
} catch {
  metadataCache = {};
}

let cacheWriteTimer;
function persistCache() {
  clearTimeout(cacheWriteTimer);
  cacheWriteTimer = setTimeout(() => {
    const temp = `${CACHE_FILE}.tmp`;
    fs.writeFileSync(temp, JSON.stringify(metadataCache));
    fs.renameSync(temp, CACHE_FILE);
  }, 300);
}

async function getMetadata(imdbId) {
  if (metadataCache[imdbId]) return metadataCache[imdbId];

  if (!API_KEY) {
    return {
      poster: null,
      director: null,
      cast: [],
      plot: null,
      metadataStatus: "missing_omdb_api_key"
    };
  }

  const url = new URL("https://www.omdbapi.com/");
  url.searchParams.set("apikey", API_KEY);
  url.searchParams.set("i", imdbId);
  url.searchParams.set("plot", "full");

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`OMDb HTTP ${response.status}`);

    const data = await response.json();
    if (data.Response !== "True") {
      const missing = {
        poster: null, director: null, cast: [], plot: null,
        metadataStatus: data.Error || "not_found"
      };
      metadataCache[imdbId] = missing;
      persistCache();
      return missing;
    }

    const result = {
      poster: data.Poster && data.Poster !== "N/A" ? data.Poster : null,
      director: data.Director && data.Director !== "N/A" ? data.Director : null,
      cast: data.Actors && data.Actors !== "N/A"
        ? data.Actors.split(",").map(name => name.trim()).filter(Boolean)
        : [],
      plot: data.Plot && data.Plot !== "N/A" ? data.Plot : null,
      metadataStatus: "available"
    };

    metadataCache[imdbId] = result;
    persistCache();
    return result;
  } catch (error) {
    return {
      poster: null, director: null, cast: [], plot: null,
      metadataStatus: "temporarily_unavailable"
    };
  }
}

async function addMetadata(movies) {
  // Bound concurrency to avoid flooding the metadata provider.
  const output = new Array(movies.length);
  let next = 0;
  const workers = Array.from(
    { length: Math.min(5, movies.length) },
    async () => {
      while (true) {
        const index = next++;
        if (index >= movies.length) return;
        output[index] = { ...movies[index], ...(await getMetadata(movies[index].imdbId)) };
      }
    }
  );
  await Promise.all(workers);
  return output;
}

function parsePositiveInt(value, fallback) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

function getYearList() {
  return Object.keys(moviesByYear).map(Number).sort((a, b) => b - a);
}

app.get("/", (req, res) => {
  res.json({
    name: "Yearly IMDb Top 250 Movies API",
    version: "1.0.0",
    endpoints: {
      health: "/api/health",
      years: "/api/years",
      yearlyMovies: "/api/movies/:year",
      yearlyMoviesQuery: "/api/movies?year=2024",
      overallTop250: "/api/movies/top250"
    },
    note: "Each release year has up to 250 movies, ranked by IMDb rating."
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    databaseLoaded: true,
    yearsAvailable: Object.keys(moviesByYear).length,
    omdbConfigured: Boolean(API_KEY)
  });
});

app.get("/api/years", (req, res) => {
  res.json({ success: true, count: getYearList().length, years: getYearList() });
});

async function respondWithYear(yearValue, req, res) {
  if (!/^\d{4}$/.test(String(yearValue))) {
    return res.status(400).json({ success: false, error: "Year must be a four-digit number." });
  }

  const year = Number(yearValue);
  const ranked = moviesByYear[year];
  if (!ranked) {
    return res.status(404).json({
      success: false,
      error: `No ranked movies found for ${year}.`,
      availableYears: getYearList()
    });
  }

  const page = parsePositiveInt(req.query.page, 1);
  const requestedLimit = parsePositiveInt(req.query.limit, 25);
  const limit = Math.min(requestedLimit, 250);
  const start = (page - 1) * limit;
  const pageMovies = ranked.slice(start, start + limit);

  if (start >= ranked.length && ranked.length > 0) {
    return res.status(400).json({ success: false, error: "Page is outside the available results." });
  }

  // Metadata is fetched lazily and cached. Large pages may need multiple requests.
  const enrichCount = Math.min(pageMovies.length, MAX_METADATA);
  const enriched = API_KEY
    ? await addMetadata(pageMovies.slice(0, enrichCount))
    : pageMovies.slice(0, enrichCount).map(movie => ({
        ...movie, poster: null, director: null, cast: [], plot: null,
        metadataStatus: "missing_omdb_api_key"
      }));
  const remaining = pageMovies.slice(enrichCount).map(movie => ({
    ...movie,
    poster: null, director: null, cast: [], plot: null,
    metadataStatus: API_KEY ? "request_next_page_for_metadata" : "missing_omdb_api_key"
  }));

  res.json({
    success: true,
    year,
    ranking: "IMDb average rating descending; vote count breaks ties",
    minimumIMDbVotes: Number(process.env.MIN_IMDB_VOTES || 1000),
    totalMovies: ranked.length,
    page,
    limit,
    returned: pageMovies.length,
    metadataEnriched: API_KEY ? enrichCount : 0,
    metadataLimitPerRequest: MAX_METADATA,
    movies: [...enriched, ...remaining]
  });
}

app.get("/api/movies/top250", async (req, res) => {
  const all = Object.values(moviesByYear).flat();
  const top = all
    .sort((a, b) => b.imdbRating - a.imdbRating || b.imdbVotes - a.imdbVotes)
    .slice(0, 250);
  const enriched = API_KEY
    ? await addMetadata(top.slice(0, MAX_METADATA))
    : top.slice(0, MAX_METADATA).map(movie => ({
        ...movie, poster: null, director: null, cast: [], plot: null,
        metadataStatus: "missing_omdb_api_key"
      }));
  const rest = top.slice(enriched.length).map(movie => ({
    ...movie, poster: null, director: null, cast: [], plot: null,
    metadataStatus: API_KEY ? "request_next_page_for_metadata" : "missing_omdb_api_key"
  }));
  res.json({ success: true, count: top.length, metadataEnriched: API_KEY ? enriched.length : 0, movies: [...enriched, ...rest] });
});

app.get("/api/movies", async (req, res) => {
  if (!req.query.year) {
    return res.status(400).json({
      success: false,
      error: "Provide a year query parameter.",
      example: "/api/movies?year=2024"
    });
  }
  return respondWithYear(req.query.year, req, res);
});

app.get("/api/movies/:year", async (req, res) => {
  return respondWithYear(req.params.year, req, res);
});

app.use((req, res) => res.status(404).json({ success: false, error: "Endpoint not found." }));

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Movie API listening on port ${PORT}`);
});