import {configureStore} from '@reduxjs/toolkit'
import MovieReducer from '../slice/MovieSlice'

export const store = configureStore({
    reducer:{
        movies: MovieReducer
    }
})