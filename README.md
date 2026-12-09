# 🎬 CineMovie — Yearly IMDb Top 250 Discovery App

A full-stack movie discovery web application built with **React**, **Material UI (MUI)**, **Vite**, and an **Express.js** REST API. Users can browse IMDb's highest-rated movies by release year, filter by genre and rating, search titles in real time, and manage a personal favorites list—enriched dynamically with posters, directors, cast, and plots from **The Movie Database (TMDB)**.

---

## 📸 Screenshots

### Home & Yearly Movie Grid (`2023` Top Rated)
Displays ranked movie cards with TMDB posters, IMDb rating badges, director credits, genre chips, favorite toggles, and a live favorites counter in the header.

<img width="1523" height="626" alt="image" src="https://github.com/user-attachments/assets/f82a695b-f8d2-42ea-b1f0-05c6c7c7f379" />


### Release Year Filter
Browse IMDb rankings across decades (`All Years` or specific release years from `2026` down through historical releases).

<img width="1504" height="766" alt="image" src="https://github.com/user-attachments/assets/6b7e27e8-845e-4d9b-85d0-f1a70273f29f" />


### Multi-Genre Filter
Combine year and rating selections with instant genre filtering (`Action`, `Adventure`, `Animation`, `Comedy`, `Crime`, `Drama`, `Fantasy`, `Horror`, `Mystery`, `Romance`, `Sci-Fi`, `Thriller`).

<img width="1534" height="751" alt="image" src="https://github.com/user-attachments/assets/aa0234ba-2035-4f05-85bd-96619d8643bd" />


### My Favorites View
Dedicated view listing all saved movies with instant add/remove heart toggles and detailed modal triggers (`LEARN MORE`).
![My Favorites Page](./assets/favorites.png)

<img width="1535" height="742" alt="image" src="https://github.com/user-attachments/assets/d4eb85ca-2efd-4369-99ac-8a3f43d4c2fe" />


---

## ✨ Features

* **Yearly & Top 250 Rankings:** Explore top-ranked movies per year or across all time (`All Years`), sorted by IMDb average rating and vote count.
* **Live Multi-Criteria Filtering:** Filter movies dynamically by **Release Year**, **Genre**, **Minimum IMDb Rating**, and **Title Search**.
* **Dynamic Metadata Enrichment & Caching:** Automatically resolves IMDb IDs via TMDB to fetch high-resolution posters, directors, cast members, and plot summaries—persisting results to a local JSON cache (`tmdb-cache.json`) with concurrent worker pooling.
* **Favorites Management:** Save and view favorite movies with a live badge counter in the navbar and a dedicated **My Favorites** view.
* **Responsive Card Grid:** Built with Material UI (`Card`, `Grid`, `Chip`) for seamless desktop and mobile browsing.

---

## 🏗️ System Architecture

The application follows a decoupled client-server architecture where the React frontend communicates with the Express backend over REST, while the backend merges local ranked IMDb datasets with cached/live TMDB metadata.

```mermaid
flowchart LR
    subgraph Client ["Frontend (React + Vite + MUI)"]
        UI["MovieGrid & MovieCard"]
        Nav["Navbar (Search, Year, Genre & Rating Filters)"]
        Fav["My Favorites View"]
    end

    subgraph Server ["Backend (Node.js + Express)"]
        CORS["CORS & JSON Middleware"]
        Router["REST API Routes (/api/movies, /api/years)"]
        Pool["Concurrent Metadata Worker Pool (15 workers)"]
    end

    subgraph Storage ["Local Data & Cache"]
        DB[("movies-by-year.json")]
        Cache[("tmdb-cache.json")]
    end

    subgraph External ["External API"]
        TMDB["TMDB v3 API (/find & /movie)"]
    end

    Nav & UI & Fav <-->|"HTTP GET (JSON)"| CORS
    CORS --> Router
    Router --> DB
    Router --> Pool
    Pool <-->|"Read / Debounced Write"| Cache
    Pool <-->|"Cache Miss: Fetch Poster, Director, Cast"| TMDB
```

---

## 🔄 Request & Metadata Enrichment Lifecycle

When the frontend requests movies for a specific year (e.g., `GET /api/movies/2023`), the backend checks its local cache before querying TMDB in parallel batches:

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React Frontend (Vite)
    participant Backend as Express API (server.js)
    participant Cache as tmdb-cache.json
    participant TMDB as TMDB v3 API

    User->>Frontend: Selects Year / Genre / Rating / Search
    Frontend->>Backend: GET /api/movies/:year?page=1&limit=250
    Backend->>Backend: Validate year & slice ranked movies
    loop Concurrent Workers (Max 15)
        Backend->>Cache: Lookup metadata by imdbId
        alt Cache Hit
            Cache-->>Backend: Return cached poster, director, cast, plot
        else Cache Miss
            Backend->>TMDB: GET /3/find/{imdbId}?external_source=imdb_id
            TMDB-->>Backend: Return TMDB movie_id
            Backend->>TMDB: GET /3/movie/{id}?append_to_response=credits
            TMDB-->>Backend: Return poster_path, Director, Cast, Overview
            Backend->>Cache: Save entry & trigger debounced disk write
        end
    end
    Backend->>Backend: Filter out entries missing poster or director
    Backend-->>Frontend: JSON Response { success, year, movies[] }
    Frontend-->>User: Render MovieCard grid with IMDb badges
```

---

## 📂 Project Structure

```text
CineMovie/
├── assets/                       # README screenshots
│   ├── home-grid.png
│   ├── year-filter.png
│   ├── genre-filter.png
│   └── favorites.png
│
├── yearly-imdb-movie-api/        # Express Backend
│   ├── data/
│   │   ├── movies-by-year.json   # Pre-built IMDb ranked dataset
│   │   └── tmdb-cache.json       # Auto-generated TMDB metadata cache
│   ├── .env                      # Backend environment variables
│   ├── package.json
│   └── server.js                 # Express server, CORS, TMDB worker pool & routes
│
└── Movie_Frontend/               # React + Vite Frontend
    ├── src/
    │   ├── components/
    │   │   ├── MovieCard.jsx     # MUI movie card with rating badge & favorite toggle
    │   │   └── Navbar.jsx        # Year, Genre, Rating filters, search bar & favorites badge
    │   ├── App.jsx               # Main state, routing & API integration
    │   └── main.jsx              # Application entry point
    ├── vite.config.js            # Vite configuration
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18+ recommended for native `fetch` support)
* **npm**
* A free **TMDB API Key** from [themoviedb.org](https://themoviedb.org)

### 1. Backend Setup (`yearly-imdb-movie-api`)

```bash
cd yearly-imdb-movie-api
npm install
```

Create a `.env` file in the backend root:
```env
PORT=3000
TMDB_API_KEY=your_tmdb_api_key_here
MAX_METADATA_PER_REQUEST=250
MIN_IMDB_VOTES=1000
```

*(Optional)* If `data/movies-by-year.json` has not been generated yet:
```bash
npm run build:data
```

Start the API server:
```bash
npm start
```

### 2. Frontend Setup (`Movie_Frontend`)

```bash
cd Movie_Frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Checks database load status, TMDB key config, and cached movie count. |
| `GET` | `/api/years` | Returns a sorted list of all available release years in the dataset. |
| `GET` | `/api/movies/:year` | Returns ranked movies for a 4-digit year (supports `?page=1&limit=250`). |
| `GET` | `/api/movies?year=2024` | Query-parameter alternative for fetching movies by year. |
| `GET` | `/api/movies/top250` | Returns the overall top 250 movies across all years. |
| `GET` | `/api/movies/all` | Paginated endpoint across the entire movie collection. |

---

## 🛠️ Tech Stack

* **Frontend:** React, React Router, Material UI (`@mui/material`, `@mui/icons-material`), Vite
* **Backend:** Node.js, Express.js, `cors`, `dotenv`
* **External Data:** IMDb Datasets & TMDB REST API v3
