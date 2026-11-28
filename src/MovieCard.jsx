import { useState, useEffect } from 'react';

const plotCache = new Map();

function MovieCard({ movie }) {
  const [plot, setPlot] = useState('');
  const [plotStatus, setPlotStatus] = useState('loading');

  useEffect(() => {
    if (plotCache.has(movie.imdbID)) {
      setPlot(plotCache.get(movie.imdbID));
      setPlotStatus('done');
      return;
    }

    const controller = new AbortController();

    const loadPlot = async () => {
      try {
        setPlotStatus('loading');
        const res = await fetch(
          `http://www.omdbapi.com/?i=${movie.imdbID}&plot=short&apikey=e258c319`,
          { signal: controller.signal }
        );

        if (!res.ok) throw new Error('Ошибка сети');

        const data = await res.json();

        if (data.Error) throw new Error(data.Error);

        const text = data.Plot !== 'N/A' ? data.Plot : 'Описание отсутствует';
        plotCache.set(movie.imdbID, text);
        setPlot(text);
        setPlotStatus('done');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setPlotStatus('error');
      }
    };

    loadPlot();

    return () => controller.abort();
  }, [movie.imdbID]);

  const posterUrl = movie.Poster !== 'N/A' ? movie.Poster :
    'https://via.placeholder.com/300x450?text=No+Poster';

  return (
    <article className="movie-card">
      <img src={posterUrl} alt={movie.Title} />
      <h3>{movie.Title}</h3>
      <p><strong>Год:</strong> {movie.Year}</p>
      <div>
        {plotStatus === 'loading' && <div className="spinner" />}
        {plotStatus === 'done' && <p>{plot}</p>}
        {plotStatus === 'error' && <p>Не удалось загрузить описание</p>}
      </div>
    </article>
  );
}

export default MovieCard;