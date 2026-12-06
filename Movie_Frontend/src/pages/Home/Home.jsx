import { Fragment, useEffect, useState, useMemo } from "react";
import { Navbar } from "../../components/Navbar/Navbar";
import MovieCard from "../../components/MovieCard";
import { useDispatch, useSelector } from "react-redux";
import { getMovies, getYears } from "../../api/movies";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export const Home = () => {
  const dispatch = useDispatch();
  const { movies } = useSelector((state) => state.movies);

  const [years, setYears] = useState([]);
  const [filters, setFilters] = useState({
    year: "all",
    genre: "all",
    rating: "all"
  });
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadYears = async () => {
      const availableYears = await getYears();
      setYears(availableYears);
    };
    loadYears();
  }, []);

  useEffect(() => {
    dispatch(getMovies(filters.year));
  }, [dispatch, filters.year]);

  const filteredMovies = useMemo(() => {
    if (!movies?.length) return [];

    return movies.filter((movie) => {
      if (!movie.poster || !movie.director) return false;

      if (
        filters.genre !== "all" &&
        !movie.genres?.includes(filters.genre)
      ) {
        return false;
      }

      if (
        filters.rating !== "all" &&
        Number(movie.imdbRating) < Number(filters.rating)
      ) {
        return false;
      }

      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const matchesTitle = movie.title?.toLowerCase().includes(q);
        const matchesDirector = movie.director?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDirector) return false;
      }

      return true;
    });
  }, [movies, filters.genre, filters.rating, searchQuery]);

  return (
    <Fragment>
      <Navbar
        years={years}
        onFilterChange={(updatedFilters) => setFilters(updatedFilters)}
        onSearch={(text) => setSearchQuery(text)}
      />

      <Box sx={{ flexGrow: 1, p: 3 }}>
        {filteredMovies.length > 0 ? (
          <Grid container spacing={3}>
            {filteredMovies.map((movie) => (
              <MovieCard key={movie.imdbId} movie={movie} />
            ))}
          </Grid>
        ) : (
          <Typography
            variant="h6"
            sx={{ color: "white", textAlign: "center", mt: 5 }}
          >
            Loading or no movies match your filters...
          </Typography>
        )}
      </Box>
    </Fragment>
  );
};
