import { useState, useEffect } from 'react';
import MovieCard from '../components/MovieCard';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function HomePage() {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadMovies = async () => {
      try {
        const res = await fetch(`https://www.omdbapi.com/?s=Marvel&apikey=${API_KEY}`);

        if (!res.ok) throw new Error('Ошибка сети');

        const data = await res.json();

        if (data.Error) {
          setMovies([]);
          setStatus('error');
          setError('Ничего не найдено');
          return;
        }
        setMovies(data.Search || []);
        setStatus('success');
      } catch (err) {
        setMovies([]);
        setStatus('error');
        setError(err.message);
      }
    };

    loadMovies();
  }, []);

  return (
    <div>
      {status === 'loading' && <p>Загрузка...</p>}

      {status === 'error' && (
        <div className="error">
          <p>Ошибка: {error}</p>
        </div>
      )}

      {status === 'success' && (
        <div className="movie-list">
          {movies.map(movie => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}

export default HomePage;
