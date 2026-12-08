import { Fragment, useState } from "react";
import { styled } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Badge, { badgeClasses } from '@mui/material/Badge';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { Link } from "react-router-dom";
import { useFavorites } from '../../context/FavouriteContext'; 
import "./Navbar.css";

export const Navbar = ({ years = [], onFilterChange, onSearch }) => {
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedRating, setSelectedRating] = useState("all");
  const [searchText, setSearchText] = useState("");

  const { favorites } = useFavorites();
 

  const handleFilterChange = (type, value) => {
    const filters = {
      year: type === "year" ? value : selectedYear,
      genre: type === "genre" ? value : selectedGenre,
      rating: type === "rating" ? value : selectedRating
    };

    if (type === "year") setSelectedYear(value);
    if (type === "genre") setSelectedGenre(value);
    if (type === "rating") setSelectedRating(value);

    if (onFilterChange) {
      onFilterChange(filters);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchText);
    }
  };

  return (
    <Fragment>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          {/* Brand Logo */}
          <Link className="navbar-brand" to="/">
            CINEMOVIE
          </Link>

          {/* Mobile Toggle */}
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarTogglerDemo02"
            aria-controls="navbarTogglerDemo02"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarTogglerDemo02">
            {/* Filters */}
            <div className="navbar-filters ms-auto">

              
              {/* Year Dropdown */}
              <select
                className="form-select filter-dropdown"
                aria-label="Filter by Year"
                value={selectedYear}
                onChange={(e) => handleFilterChange("year", e.target.value)}
              >
                <option value="all">All Years</option>
                {years.map((year) => (
                  <option key={year} value={String(year)}>
                    {year}
                  </option>
                ))}
              </select>

              {/* Genre Dropdown */}
              <select
                className="form-select filter-dropdown"
                aria-label="Filter by Genre"
                value={selectedGenre}
                onChange={(e) => handleFilterChange("genre", e.target.value)}
              >
                <option value="all">All Genres</option>
                <option value="Action">Action</option>
                <option value="Adventure">Adventure</option>
                <option value="Animation">Animation</option>
                <option value="Comedy">Comedy</option>
                <option value="Crime">Crime</option>
                <option value="Drama">Drama</option>
                <option value="Fantasy">Fantasy</option>
                <option value="Horror">Horror</option>
                <option value="Mystery">Mystery</option>
                <option value="Romance">Romance</option>
                <option value="Sci-Fi">Sci-Fi</option>
                <option value="Thriller">Thriller</option>
              </select>

              {/* Rating Dropdown */}
              <select
                className="form-select filter-dropdown"
                aria-label="Filter by Rating"
                value={selectedRating}
                onChange={(e) => handleFilterChange("rating", e.target.value)}
              >
                <option value="all">All Ratings</option>
                <option value="9">9+ IMDb</option>
                <option value="8">8+ IMDb</option>
                <option value="7">7+ IMDb</option>
                <option value="6">6+ IMDb</option>
                <option value="5">5+ IMDb</option>
              </select>
            </div>

            {/* Search */}
            <form className="d-flex navbar-search" onSubmit={handleSearch}>
              <input
                className="form-control me-2"
                type="search"
                placeholder="Search movies..."
                aria-label="Search"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  if (onSearch) onSearch(e.target.value);
                }}
              />
              <button className="btn btn-primary" type="submit">
                Search
              </button>
            </form>

            <IconButton
              component={Link}
              to="/favorites"
              aria-label="view favorites"
              sx={{ color: "white", ml: 2 }}
            >
              <Badge badgeContent={favorites.length} color="error">
                <FavoriteIcon />
              </Badge>
            </IconButton>
          </div>
        </div>
      </nav>
    </Fragment>
  );
};
