import { Link } from 'react-router-dom';

function MovieCard({ movie }) {
  const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : '/no-poster.svg';

  return (
    <article className="movie-card">
      <Link to={`/movie/${movie.imdbID}`} state={{ movie }}>
        <img src={posterUrl} alt={movie.Title} />
        <h3>{movie.Title}</h3>
        <p><strong>Год:</strong> {movie.Year}</p>
      </Link>
    </article>
  );
}

export default MovieCard;
