import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { Link } from 'react-router-dom';
import { useFavorites } from '../../context/FavouriteContext'; 
import MovieCard from '../../components/MovieCard'; 

export default function FavoritesPage() {
  const { favorites } = useFavorites();

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 3 }}>
        My Favorites ({favorites.length})
      </Typography>

      {favorites.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 10,
            px: 2,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px dashed',
            borderColor: 'divider',
          }}
        >
          <FavoriteBorderIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 1.5 }} />
          <Typography variant="h6" gutterBottom>
            No favorite movies yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Click the heart icon on any movie card to save it here.
          </Typography>
          <Button component={Link} to="/" variant="contained">
            Browse Movies
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2.5}>
          {favorites.map((movie) => (
            <MovieCard key={movie.id || movie.title} movie={movie} />
          ))}
        </Grid>
      )}
    </Container>
  );
}
