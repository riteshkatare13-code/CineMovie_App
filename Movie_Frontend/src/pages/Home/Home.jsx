import { Fragment } from "react"
import { Navbar } from "../../components/Navbar/Navbar"
import MovieCard from "../../components/MovieCard"
import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { getMovies } from "../../api/movies"
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';


export const Home = () => {

    const dispatch = useDispatch();

    const { movies } = useSelector(state => state.movies);

    console.log(movies);

    useEffect(() => {
        dispatch(getMovies());
    }, [])

    return(
        <Fragment>
            <Navbar />

            <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={2}>
                    {
                        movies?.length > 0 && movies.map(movie => <MovieCard  key={movie.imdbId}  movie={movie}/>)
                    }
                </Grid>
            </Box>
        </Fragment>
    )
}

