# Yearly IMDb Top 250 Movies API

A Node.js + Express REST API that stores the top 250 highest-rated movies **for each release year** in the IMDb public datasets.

## Movie fields

Every record includes `imdbId`, `title`, `year`, `imdbRating`, `imdbVotes`, `runtimeMinutes`, and `genres`.

The API additionally enriches records with:
- `poster`
- `director`
- `cast` (array of actor names)
- `plot`

Poster/director/cast/plot are fetched from OMDb by IMDb ID on demand and cached locally. The first request for a movie may take longer. Metadata is limited to 25 uncached records per API request by default to respect provider quotas.

## Replit setup

1. Create a Node.js Repl.
2. Upload/extract this project into the Repl.
3. Open **Tools → Secrets** and add:
   - `OMDB_API_KEY` = your OMDb API key
   - optionally `MIN_IMDB_VOTES` = `1000`
4. In the Shell run:

   ```bash
   npm install
   npm run build:data
   ```

   The data build downloads IMDb's compressed TSV datasets and may take several minutes. Ensure the Repl has enough memory and disk space.

5. Click Run (or run `npm start`). Replit should expose the app's port 3000.

## Get an OMDb key

Request a key at https://www.omdbapi.com/apikey.aspx and add it as a Replit Secret. Do not put the key in source code or commit it to Git.

Without the key, the yearly rankings still work, but poster/director/cast/plot will be `null` or empty and `metadataStatus` will explain why.

## Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API information |
| GET | `/api/health` | Health and configuration |
| GET | `/api/years` | All available years |
| GET | `/api/movies/2024` | Top movies for 2024 |
| GET | `/api/movies?year=2024` | Same, query-string form |
| GET | `/api/movies/2024?page=2&limit=25` | Pagination |
| GET | `/api/movies/top250` | Overall top 250 across all included years |

Default page size is 25. Maximum is 250. To limit OMDb usage, no more than 25 uncached records are enriched per request by default. Set `MAX_METADATA_PER_REQUEST` in Replit Secrets if you intentionally want to change this.

## Ranking method

- Only `titleType=movie` titles are included.
- Adult titles are excluded.
- Minimum vote threshold defaults to 1,000 votes.
- Sort: IMDb average rating descending, then number of votes descending.
- Each year stores at most 250 titles.

This is a computed yearly top-rated list from the current IMDb dataset, **not an official historical IMDb chart**. IMDb datasets are refreshed daily and are provided for personal and non-commercial use; review IMDb's terms before publishing or redistributing the resulting data.

## Data sources

- IMDb non-commercial datasets: https://developer.imdb.com/non-commercial-datasets/
- OMDb API: https://www.omdbapi.com/
