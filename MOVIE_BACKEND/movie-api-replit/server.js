require("dotenv").config();
const dns = require("node:dns");
dns.setDefaultResultOrder("ipv4first");

const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const cors = require("cors");

const app = express();
app.disable("x-powered-by");

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204
  })
);

app.use(express.json());

const PORT = Number(process.env.PORT || 3000);
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const MAX_METADATA = Number(process.env.MAX_METADATA_PER_REQUEST || 250);

const TMDB_API_BASE = ["https://", "api.", "themoviedb.org", "/3"].join("");
const TMDB_IMAGE_BASE = ["https://", "image.", "tmdb.org", "/t/p/w500"].join("");

const DB_FILE = path.join(__dirname, "data", "movies-by-year.json");
const CACHE_FILE = path.join(__dirname, "data", "tmdb-cache.json");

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
  if (metadataCache[imdbId]) {
    return metadataCache[imdbId];
  }

  if (!TMDB_API_KEY) {
    return {
      poster: null,
      director: null,
      cast: [],
      plot: null,
      metadataStatus: "missing_tmdb_api_key"
    };
  }

  try {
    // 1. Find TMDB movie ID using IMDb ID
    const findUrl = new URL(`${TMDB_API_BASE}/find/${imdbId}`);
    findUrl.searchParams.set("api_key", TMDB_API_KEY);
    findUrl.searchParams.set("external_source", "imdb_id");

    const findRes = await fetch(findUrl);
    if (!findRes.ok) {
      throw new Error(`TMDB Find HTTP ${findRes.status}`);
    }

    const findData = await findRes.json();
    const movieMatch = findData.movie_results?.[0];

    if (!movieMatch) {
      const missing = {
        poster: null,
        director: null,
        cast: [],
        plot: null,
        metadataStatus: "not_found"
      };
      metadataCache[imdbId] = missing;
      persistCache();
      return missing;
    }

   
    const detailsUrl = new URL(`${TMDB_API_BASE}/movie/${movieMatch.id}`);
    detailsUrl.searchParams.set("api_key", TMDB_API_KEY);
    detailsUrl.searchParams.set("append_to_response", "credits");

    const detailsRes = await fetch(detailsUrl);
    if (!detailsRes.ok) {
      throw new Error(`TMDB Details HTTP ${detailsRes.status}`);
    }

    const details = await detailsRes.json();

    const directors = (details.credits?.crew || [])
      .filter((person) => person.job === "Director")
      .map((person) => person.name);

    const cast = (details.credits?.cast || [])
      .slice(0, 6)
      .map((actor) => actor.name);

    const result = {
      poster: details.poster_path
        ? `${TMDB_IMAGE_BASE}${details.poster_path}`
        : null,
      director: directors.length > 0 ? directors.join(", ") : null,
      cast,
      plot: details.overview || null,
      metadataStatus: "available"
    };

    metadataCache[imdbId] = result;
    persistCache();
    return result;
  } catch (error) {
    console.error(
      `TMDB metadata error for ${imdbId}:`,
      error.cause?.message || error.message
    );
    return {
      poster: null,
      director: null,
      cast: [],
      plot: null,
      metadataStatus: "temporarily_unavailable"
    };
  }
}

async function addMetadata(movies) {
  const output = new Array(movies.length);
  let next = 0;

  const workers = Array.from(
    { length: Math.min(15, movies.length) },
    async () => {
      while (true) {
        const index = next++;
        if (index >= movies.length) return;

        output[index] = {
          ...movies[index],
          ...(await getMetadata(movies[index].imdbId))
        };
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
  return Object.keys(moviesByYear)
    .map(Number)
    .sort((a, b) => b - a);
}

async function prepareMoviePage(movies, page, limit) {
  const enrichCount = Math.min(movies.length, MAX_METADATA);

  const enriched = TMDB_API_KEY
    ? await addMetadata(movies.slice(0, enrichCount))
    : movies.slice(0, enrichCount).map((movie) => ({
        ...movie,
        poster: null,
        director: null,
        cast: [],
        plot: null,
        metadataStatus: "missing_tmdb_api_key"
      }));

  // Filter out entries with null poster or director
  const validMovies = enriched.filter(
    (movie) => movie.poster !== null && movie.director !== null
  );

  return {
    page,
    limit,
    returned: validMovies.length,
    metadataEnriched: TMDB_API_KEY ? enrichCount : 0,
    metadataLimitPerRequest: MAX_METADATA,
    movies: validMovies
  };
}



app.get("/", (req, res) => {
  res.json({
    name: "Yearly IMDb Top 250 Movies API",
    version: "2.0.0 (TMDB Powered)",
    endpoints: {
      health: "/api/health",
      years: "/api/years",
      yearlyMovies: "/api/movies/:year",
      yearlyMoviesQuery: "/api/movies?year=2024",
      overallTop250: "/api/movies/top250",
      allMovies: "/api/movies/all?page=1&limit=250"
    }
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    databaseLoaded: true,
    yearsAvailable: getYearList().length,
    tmdbConfigured: Boolean(TMDB_API_KEY),
    cachedMovies: Object.keys(metadataCache).length
  });
});

app.get("/api/years", (req, res) => {
  const years = getYearList();
  res.json({
    success: true,
    count: years.length,
    years
  });
});

async function respondWithYear(yearValue, req, res) {
  if (!/^\d{4}$/.test(String(yearValue))) {
    return res.status(400).json({
      success: false,
      error: "Year must be a four-digit number."
    });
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
  const limit = Math.min(parsePositiveInt(req.query.limit, 250), 250);
  const start = (page - 1) * limit;
  const pageMovies = ranked.slice(start, start + limit);

  if (start >= ranked.length && ranked.length > 0) {
    return res.status(400).json({
      success: false,
      error: "Page is outside the available results."
    });
  }

  const prepared = await prepareMoviePage(pageMovies, page, limit);

  res.json({
    success: true,
    year,
    ranking: "IMDb average rating descending; vote count breaks ties",
    minimumIMDbVotes: Number(process.env.MIN_IMDB_VOTES || 1000),
    totalMovies: ranked.length,
    ...prepared
  });
}

app.get("/api/movies/top250", async (req, res) => {
  const all = Object.values(moviesByYear).flat();
  const top = all
    .sort((a, b) => b.imdbRating - a.imdbRating || b.imdbVotes - a.imdbVotes)
    .slice(0, 250);

  const page = parsePositiveInt(req.query.page, 1);
  const limit = Math.min(parsePositiveInt(req.query.limit, 250), 250);
  const start = (page - 1) * limit;
  const pageMovies = top.slice(start, start + limit);

  if (start >= top.length) {
    return res.status(400).json({
      success: false,
      error: "Page is outside the available results."
    });
  }

  const prepared = await prepareMoviePage(pageMovies, page, limit);

  res.json({
    success: true,
    count: top.length,
    totalMovies: top.length,
    ...prepared
  });
});

app.get("/api/movies/all", async (req, res) => {
  const all = Object.values(moviesByYear).flat();
  const page = parsePositiveInt(req.query.page, 1);
  const limit = Math.min(parsePositiveInt(req.query.limit, 250), 250);
  const start = (page - 1) * limit;
  const pageMovies = all.slice(start, start + limit);

  if (start >= all.length) {
    return res.status(400).json({
      success: false,
      error: "Page is outside the available results."
    });
  }

  const prepared = await prepareMoviePage(pageMovies, page, limit);

  res.json({
    success: true,
    totalMovies: all.length,
    ...prepared
  });
});

app.get("/api/movies/:year", (req, res) => {
  respondWithYear(req.params.year, req, res);
});

app.get("/api/movies", (req, res) => {
  if (!req.query.year) {
    return res.status(400).json({
      success: false,
      error: "Provide a year query parameter, e.g. /api/movies?year=2024"
    });
  }
  respondWithYear(req.query.year, req, res);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`TMDB API Key loaded: ${Boolean(TMDB_API_KEY)}`);
});
