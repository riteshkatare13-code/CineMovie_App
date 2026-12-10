import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import FavoriteIcon from '@mui/icons-material/Favorite';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import StarIcon from '@mui/icons-material/Star';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { useState } from 'react';
import { useFavorites } from '../../context/FavouriteContext';

export default function MovieCard({ movie }) {
  const { title, director, poster, genres, imdbRating, imdbId } = movie;
  const { isFavorite, toggleFavorite } = useFavorites();
  const [toastOpen, setToastOpen] = useState(false);

  const favorited = isFavorite(movie);

  const handleAddToFavouriteClick = () => {
    toggleFavorite(movie);
    setToastOpen(true);
  };

  const onLearnMoreClick = () => {

    window.open(`https://www.imdb.com/title/${imdbId}/`, '_blank', 'noopener,noreferrer');
  };

  return (
    <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 2,
          overflow: 'hidden',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: 6,
          },
        }}
      >
        {/* Poster Wrapper with Top-Right IMDb Badge */}
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            image={poster}
            alt={title}
            sx={{
              width: '100%',
              aspectRatio: '2 / 3',
              objectFit: 'cover',
              display: 'block',
            }}
          />
          {imdbRating && (
            <Box
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.4,
                px: 0.85,
                py: 0.35,
                borderRadius: 1.5,
                bgcolor: 'rgba(18, 18, 18, 0.78)',
                backdropFilter: 'blur(4px)',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.4)',
              }}
            >
              <StarIcon sx={{ fontSize: 15, color: '#F5C518' }} />
              <Typography
                variant="caption"
                component="span"
                sx={{
                  fontWeight: 700,
                  color: '#FFFFFF',
                  lineHeight: 1,
                }}
              >
                {Number(imdbRating).toFixed(1)}
              </Typography>
            </Box>
          )}
        </Box>

        <CardContent sx={{ flexGrow: 1, p: 1.5, pb: 0.5 }}>
          <Typography
            variant="subtitle1"
            component="div"
            sx={{
              fontWeight: 600,
              lineHeight: 1.25,
              display: '-webkit-box',
              WebkitLineClamp: 1,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              mb: 0.5,
            }}
          >
            {title}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              display: '-webkit-box',
              WebkitLineClamp: 1,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            Directed By: {director}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', gap: 0.5 }}>
            {genres?.map((genre) => (
              <Chip key={genre} label={genre} size="small" />
            ))}
          </Stack>
        </CardContent>

        <CardActions sx={{ px: 1.5, py: 0.75, justifyContent: 'space-between' }}>
          <IconButton
            size="small"
            aria-label={favorited ? 'remove from favorites' : 'add to favorites'}
            onClick={handleAddToFavouriteClick}
            sx={{
              ml: -0.5,
              color: favorited ? 'error.main' : 'action.active',
              transition: 'transform 0.15s ease',
              '&:active': { transform: 'scale(1.3)' },
            }}
          >
            <FavoriteIcon fontSize="small" />
          </IconButton>
          <Button size="small" onClick={onLearnMoreClick}>
            Learn More
          </Button>
        </CardActions>
      </Card>

      {/* Instant UI Feedback Toast */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={2000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToastOpen(false)}
          severity={favorited ? 'success' : 'info'}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {favorited ? `Added "${title}" to Favorites` : `Removed "${title}" from Favorites`}
        </Alert>
      </Snackbar>
    </Grid>
  );
}
