/**
 * Netflix-style landing page using TMDB API
 * https://developer.themoviedb.org/docs/getting-started
 */

const API_KEY = '2111d5e96da9c8e54d62eefbf437098c';
const BASE_URL = 'https://api.themoviedb.org/3';
const DEFAULT_IMAGE_BASE = 'https://image.tmdb.org/t/p';

let imageConfig = {
  secure_base_url: DEFAULT_IMAGE_BASE + '/',
  backdrop_sizes: ['w300', 'w780', 'w1280', 'original'],
  poster_sizes: ['w92', 'w154', 'w185', 'w342', 'w500', 'original'],
};

async function fetchConfig() {
  try {
    const res = await fetch(`${BASE_URL}/configuration?api_key=${API_KEY}`);
    const data = await res.json();
    if (data.images) {
      imageConfig = {
        secure_base_url: data.images.secure_base_url || imageConfig.secure_base_url,
        backdrop_sizes: data.images.backdrop_sizes || imageConfig.backdrop_sizes,
        poster_sizes: data.images.poster_sizes || imageConfig.poster_sizes,
      };
    }
  } catch (e) {
    console.warn('Config fetch failed, using defaults', e);
  }
}

function imageUrl(path, sizeType = 'poster', size = 'w500') {
  if (!path) return null;
  const sizes = sizeType === 'backdrop' ? imageConfig.backdrop_sizes : imageConfig.poster_sizes;
  const s = sizes.includes(size) ? size : (sizes[sizes.length - 1] || 'original');
  return `${imageConfig.secure_base_url}${s}${path}`;
}

async function fetchJson(endpoint) {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  const sep = url.includes('?') ? '&' : '?';
  const withKey = `${url}${sep}api_key=${API_KEY}`;
  const res = await fetch(withKey);
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
  return res.json();
}

async function loadHero(movie) {
  const heroTitle = document.getElementById('hero-title');
  const heroOverview = document.getElementById('hero-overview');
  const heroBackdrop = document.getElementById('hero-backdrop');

  heroTitle.textContent = movie.title || movie.name || 'Movie';
  heroOverview.textContent = movie.overview || '';

  const backdropPath = movie.backdrop_path;
  if (backdropPath) {
    heroBackdrop.src = imageUrl(backdropPath, 'backdrop', 'w1280');
    heroBackdrop.alt = movie.title || 'Backdrop';
  } else {
    heroBackdrop.removeAttribute('src');
  }
}

function createMovieCard(movie, usePoster = true) {
  const path = usePoster ? movie.poster_path : movie.backdrop_path;
  const title = movie.title || movie.name || 'Movie';
  const src = path ? imageUrl(path, usePoster ? 'poster' : 'backdrop', usePoster ? 'w500' : 'w780') : '';

  const card = document.createElement('div');
  card.className = 'movie-card' + (usePoster ? ' poster' : '');
  card.setAttribute('data-id', movie.id);
  card.innerHTML = `
    <img src="${src || ''}" alt="${title}" loading="lazy" onerror="this.style.background='#333'" />
  `;
  card.addEventListener('click', () => {
    const heroMovie = { ...movie, title: movie.title || movie.name };
    loadHero(heroMovie);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  return card;
}

function renderRow(containerId, movies) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  if (!movies || !movies.length) return;
  movies.forEach((m) => container.appendChild(createMovieCard(m, true)));
}

function skeletonRow(containerId, count = 8) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const div = document.createElement('div');
    div.className = 'skeleton-card skeleton';
    container.appendChild(div);
  }
}

async function fetchTrending() {
  const data = await fetchJson('/trending/movie/day?language=en-US');
  return data.results || [];
}

async function fetchPopular() {
  const data = await fetchJson('/movie/popular?language=en-US&page=1');
  return data.results || [];
}

async function fetchTopRated() {
  const data = await fetchJson('/movie/top_rated?language=en-US&page=1');
  return data.results || [];
}

async function fetchNowPlaying() {
  const data = await fetchJson('/movie/now_playing?language=en-US&page=1');
  return data.results || [];
}

async function init() {
  await fetchConfig();

  const rowIds = ['row-trending', 'row-popular', 'row-top-rated', 'row-now-playing'];
  rowIds.forEach((id) => skeletonRow(id));

  const [trending, popular, topRated, nowPlaying] = await Promise.all([
    fetchTrending(),
    fetchPopular(),
    fetchTopRated(),
    fetchNowPlaying(),
  ]);

  const heroMovie = trending.find((m) => m.backdrop_path) || trending[0] || {};
  if (heroMovie.title || heroMovie.name) {
    loadHero(heroMovie);
  } else {
    document.getElementById('hero-title').textContent = 'Movies';
  }

  renderRow('row-trending', trending);
  renderRow('row-popular', popular);
  renderRow('row-top-rated', topRated);
  renderRow('row-now-playing', nowPlaying);
}

const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

init().catch((err) => {
  console.error(err);
  document.getElementById('hero-title').textContent = 'Unable to load movies';
});
