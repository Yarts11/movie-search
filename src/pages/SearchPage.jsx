import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

import MovieCard from '../components/MovieCard';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(urlQuery);

  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  const fetchMovies = async (query) => {
    setStatus('loading');
    setError(null);

    try {
      const res = await fetch(
        `http://www.omdbapi.com/?s=${encodeURIComponent(query)}&apikey=${API_KEY}`
      );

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

    useEffect(() => {
    if (urlQuery) fetchMovies(urlQuery);
  }, [urlQuery]);

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <button onClick={() => setSearchParams({ q: query })} disabled={status === 'loading'}>
        Найти
      </button>

      {status === 'idle' && (
        <p>Введите название фильма и нажмите «Найти».</p>
      )}

      {status === 'loading' && <p>Загрузка...</p>}

      {status === 'error' && (
        <div className="error">
          <p>Ошибка: {error}</p>
        </div>
      )}

      {status === 'success' && movies.length === 0 && (
        <p>Ничего не найдено по вашему запросу.</p>
      )}

      {status === 'success' && movies.length > 0 && (
        <div className="movie-list">
          {movies.map(movie => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchPage;
