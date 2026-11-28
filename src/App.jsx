import { useState } from 'react';
import MovieCard from './MovieCard';

function App() {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [searchedQuery, setSearchedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const totalPages = Math.ceil(totalResults / 10);

    const fetchMovies = async (query, p = 1) => {
    setStatus('loading');
    setError(null);

    try {
      const res = await fetch(
        `http://www.omdbapi.com/?s=${encodeURIComponent(query)}&page=${p}&apikey=e258c319`
      );

      if (!res.ok) throw new Error('Ошибка сети');

      const data = await res.json();

      if (data.Error) {
        setMovies([]);
        setTotalResults(0);
        setStatus('error');
        setError('Ничего не найдено');
        return;
      }
      setMovies(data.Search || []);
      setSearchedQuery(query);
      setPage(p);
      setTotalResults(Number(data.totalResults) || 0);
      setStatus('success');
    } catch (err) {
      setMovies([]);
      setTotalResults(0);
      setStatus('error');
      setError(err.message);
    }
  };

  const handlePageChange = (newPage) => {
    fetchMovies(searchedQuery, newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <button onClick={() => fetchMovies(query, 1)} disabled={status === 'loading'}>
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
            {status === 'success' && totalPages > 1 && (
        <div className="pagination">
          <button onClick={() => handlePageChange(page - 1)} disabled={page <= 1}>
            ← Предыдущая
          </button>
          <span>Страница {page} из {totalPages}</span>
          <button onClick={() => handlePageChange(page + 1)} disabled={page >= totalPages}>
            Следующая →
          </button>
        </div>
      )}
    </div>
  );
}

export default App;