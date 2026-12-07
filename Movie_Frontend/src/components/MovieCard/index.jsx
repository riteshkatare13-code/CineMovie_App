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

export default function MovieCard({ movie }) {
  const { title, director, poster, genres, imdbRating } = movie;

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
          <IconButton size="small" aria-label="add to favorites" sx={{ ml: -0.5 }}>
            <FavoriteIcon fontSize="small" />
          </IconButton>
          <Button size="small">Learn More</Button>
        </CardActions>
      </Card>
    </Grid>
  );
}
