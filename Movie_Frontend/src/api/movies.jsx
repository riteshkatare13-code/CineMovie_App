import axios from "axios";
import { setMovies } from "../slice/MovieSlice";

export const getMovies = () => async (dispatch) => {
    const URL =
        "https://expert-acorn-4q76x7px4prg35775-3000.app.github.dev/api/movies/all?page=1&limit=250";

    try {
        const response = await axios.get(URL);

        

        dispatch(setMovies(response.data.movies))

        return response.data.movies;

    } catch (error) {
        console.error(
            "Movies API Error:",
            error.response?.data || error.message
        );

        dispatch({
            type: "GET_MOVIES_FAILURE",
            payload: error.message
        });
    }
};
