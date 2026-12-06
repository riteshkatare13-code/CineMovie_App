import axios from "axios";
import { setMovies } from "../slice/MovieSlice";

export const API_BASE_URL =
  "https://expert-acorn-4q76x7px4prg35775-3000.app.github.dev/api";

export const getMovies = (year = "all") => async (dispatch) => {
  const URL =
    year && year !== "all"
      ? `${API_BASE_URL}/movies/${year}?limit=250`
      : `${API_BASE_URL}/movies/all?page=1&limit=250`;

  try {
    const response = await axios.get(URL);

    dispatch(setMovies(response.data.movies));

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

export const getYears = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/years`);
    return response.data.years || [];
  } catch (error) {
    console.error(
      "Years API Error:",
      error.response?.data || error.message
    );
    return [];
  }
};
