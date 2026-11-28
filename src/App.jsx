import { useState, useEffect } from 'react';
import MovieCard from './MovieCard';


const HISTORY_KEY = 'movie-search-history';
const HISTORY_LIMIT = 5;

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, HISTORY_LIMIT) : [];
  } catch {
    return [];
  }
}

function App() {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [searchedQuery, setSearchedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const totalPages = Math.ceil(totalResults / 10);

    const [yearFrom, setYearFrom] = useState('');
    const [yearTo, setYearTo] = useState('');

    const [history, setHistory] = useState(loadHistory);

    useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    }, [history]);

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

  const addToHistory = (q) => {
    setHistory(prev =>
      [q, ...prev.filter(h => h.toLowerCase() !== q.toLowerCase())].slice(0, HISTORY_LIMIT)
    );
  };

  const runSearch = (q) => {
    const trimmed = q.trim();
    if (trimmed) addToHistory(trimmed);
    setQuery(q);
    fetchMovies(q, 1);
  };

  const from = yearFrom === '' ? null : Number(yearFrom);
  const to = yearTo === '' ? null : Number(yearTo);
  const rangeError = from !== null && to !== null && from > to;

  const filteredMovies = rangeError
    ? movies
    : movies.filter(movie => {
        const year = parseInt(movie.Year, 10);
        if (Number.isNaN(year)) return true;
        if (from !== null && year < from) return false;
        if (to !== null && year > to) return false;
        return true;
      });

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <button onClick={() => runSearch(query)} disabled={status === 'loading'}>
        Найти
      </button>

        {history.length > 0 && (
        <div className="history">
          <span>Недавние запросы:</span>
          {history.map(h => (
            <button key={h} onClick={() => runSearch(h)} disabled={status === 'loading'}>
              {h}
            </button>
          ))}
          <button onClick={() => setHistory([])}>Очистить</button>
        </div>
        )}

        <div className="year-filter">
        <span>Год выпуска:</span>
        <label>
          от{' '}
          <input type="number" value={yearFrom} onChange={e => setYearFrom(e.target.value)} placeholder="1990" />
        </label>
        <label>
          до{' '}
          <input type="number" value={yearTo} onChange={e => setYearTo(e.target.value)} placeholder="2024" />
        </label>
      </div>
      {rangeError && <p className="error">Год «от» не может быть больше года «до»</p>}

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

      {status === 'success' && movies.length > 0 && filteredMovies.length === 0 && (
        <p>На этой странице нет фильмов в выбранном диапазоне лет.</p>
      )}

      {status === 'success' && filteredMovies.length > 0 && (
        <div className="movie-list">
          {filteredMovies.map(movie => (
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