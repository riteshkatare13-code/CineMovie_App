import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import FavoriteIcon from '@mui/icons-material/Favorite';
import Grid from '@mui/material/Grid';

export default function MovieCard({ movie }) {
  const { title, director, poster } = movie;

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
        <CardMedia
          component="img"
          image={poster}
          alt={title}
          sx={{
            width: '100%',
            aspectRatio: '2 / 3',
            objectFit: 'cover',
          }}
        />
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
        </CardContent>
        <CardActions sx={{ px: 1, py: 0.5, justifyContent: 'space-between' }}>
          <IconButton size="small" aria-label="add to favorites">
            <FavoriteIcon fontSize="small" />
          </IconButton>
          <Button size="small">Learn More</Button>
        </CardActions>
      </Card>
    </Grid>
  );
}
