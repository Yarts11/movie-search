import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function MovieDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [movie, setMovie] = useState(location.state?.movie || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadMovie = async () => {
      try {
        setLoading(true);
        setError(null);
        const url = `https://www.omdbapi.com/?i=${id}&plot=full&apikey=${API_KEY}`;
        const res = await fetch(url);

        if (!res.ok) throw new Error('Ошибка сети');

        const data = await res.json();

        if (data.Error) throw new Error('Фильм не найден');

        setMovie(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadMovie();
  }, [id]);

  const posterUrl = movie && movie.Poster && movie.Poster !== 'N/A'
    ? movie.Poster
    : '/no-poster.svg';

  return (
    <div>
      <button onClick={() => navigate(-1)}>← Назад</button>

      {loading && <p>Загрузка...</p>}

      {error && (
        <div className="error">
          <p>Ошибка: {error}</p>
        </div>
      )}

      {movie && !error && (
        <div>
          <img src={posterUrl} alt={movie.Title} />
          <h2>{movie.Title}</h2>
          <p><strong>Год:</strong> {movie.Year}</p>
          {!loading && (
            <>
              <p><strong>Жанр:</strong> {movie.Genre}</p>
              <p><strong>Режиссёр:</strong> {movie.Director}</p>
              <p><strong>Актёры:</strong> {movie.Actors}</p>
              <p><strong>Рейтинг IMDb:</strong> {movie.imdbRating}</p>
              <p><strong>Описание:</strong> {movie.Plot}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default MovieDetailsPage;
