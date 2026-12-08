import { createContext, useContext, useState, useEffect } from "react";


const FavoritesContext = createContext();

export const FavoritesProvider = ({children}) => {

    const [favorites, setFavorites] = useState(() => {
        const saved = localStorage.getItem("cinemovie_favorites");
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem("cinemovie_favorites", JSON.stringify(favorites));
    }, [favorites])

    const getMovieId = (movie) => movie.id || movie.title;

    const isFavorite = (movie) => {
        const targetId = getMovieId(movie);
        return favorites.some((fav) => getMovieId(fav) === targetId)
    }

    const toggleFavorite = (movie) => {
        const targetId = getMovieId(movie);

        setFavorites((prev) => prev.some((fav) => getMovieId(fav) === targetId)
            ? prev.filter((fav) => getMovieId(fav) !== targetId)
            :[...prev, movie]
        )
    }

    return(
        <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite}}>
            {children}
        </FavoritesContext.Provider>
    )
}

export const useFavorites = () => useContext(FavoritesContext);

