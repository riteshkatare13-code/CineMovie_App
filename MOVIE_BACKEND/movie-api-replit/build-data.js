const fs = require("node:fs");
const path = require("node:path");
const { Readable } = require("node:stream");
const { createGunzip } = require("node:zlib");
const { parse } = require("csv-parse");

const DATASETS = {
  basics: "https://datasets.imdbws.com/title.basics.tsv.gz",
  ratings: "https://datasets.imdbws.com/title.ratings.tsv.gz"
};

const MIN_VOTES = Number(process.env.MIN_IMDB_VOTES || 1000);
const OUTPUT = path.join(__dirname, "data", "movies-by-year.json");

async function* readTsv(url) {
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`IMDb download failed (${response.status}): ${url}`);
  }

  const parser = Readable.fromWeb(response.body)
    .pipe(createGunzip())
    .pipe(parse({
      columns: true,
      delimiter: "\t",
      skip_empty_lines: true,
      relax_column_count: true
    }));

  for await (const row of parser) yield row;
}

async function main() {
  console.log("Downloading IMDb ratings dataset...");
  const ratings = new Map();

  for await (const row of readTsv(DATASETS.ratings)) {
    const votes = Number(row.numVotes);
    const rating = Number(row.averageRating);
    if (Number.isFinite(votes) && Number.isFinite(rating) && votes >= MIN_VOTES) {
      ratings.set(row.tconst, { rating, votes });
    }
  }
  console.log(`Loaded ${ratings.size.toLocaleString()} rated titles.`);

  console.log("Streaming IMDb title basics and selecting yearly top 250...");
  const byYear = Object.create(null);
  let scanned = 0;

  for await (const row of readTsv(DATASETS.basics)) {
    scanned++;
    if (row.titleType !== "movie" || row.isAdult !== "0" || row.startYear === "\\N") continue;

    const year = Number(row.startYear);
    if (!Number.isInteger(year) || year < 1888) continue;

    const score = ratings.get(row.tconst);
    if (!score) continue;

    const movie = {
      imdbId: row.tconst,
      title: row.primaryTitle,
      year,
      imdbRating: score.rating,
      imdbVotes: score.votes,
      runtimeMinutes: row.runtimeMinutes === "\\N" ? null : Number(row.runtimeMinutes),
      genres: row.genres === "\\N" ? [] : row.genres.split(",")
    };

    const list = byYear[year] || (byYear[year] = []);
    list.push(movie);
    list.sort((a, b) => b.imdbRating - a.imdbRating || b.imdbVotes - a.imdbVotes);
    if (list.length > 250) list.pop();

    if (scanned % 1000000 === 0) {
      console.log(`Scanned ${scanned.toLocaleString()} titles...`);
    }
  }

  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  const temp = `${OUTPUT}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(byYear));
  fs.renameSync(temp, OUTPUT);

  const years = Object.keys(byYear);
  console.log(`Done. Built ${years.length} yearly lists (${years.sort().at(0)}–${years.sort().at(-1)}).`);
  console.log(`Saved ${OUTPUT}`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});