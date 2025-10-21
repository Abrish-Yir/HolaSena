document.addEventListener('DOMContentLoaded', () => {
    // --- Element Selection ---
    const body = document.body;
    const themeToggle = document.getElementById('theme-toggle');
    const lightIcon = themeToggle.querySelector('.light-icon');
    const darkIcon = themeToggle.querySelector('.dark-icon');
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    const movieGrid = document.getElementById('movie-grid');
    const loadingSpinner = document.getElementById('loading-spinner');
    const movieModal = document.getElementById('movie-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const modalBody = document.getElementById('modal-body');
    const noResultsMessage = document.getElementById('no-results-message');

    // --- API Configuration ---
    const API_KEY = '33b00da67b4528adfc37d3270a38c501';
    const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w500';

    // --- Theme Toggle Logic ---
    const storedTheme = localStorage.getItem('theme') || 'light';
    body.classList.remove('light', 'dark');
    body.classList.add(storedTheme);
    updateThemeIcons(storedTheme);

    function updateThemeIcons(theme) {
        if (theme === 'dark') {
            lightIcon.classList.add('hidden');
            darkIcon.classList.remove('hidden');
        } else {
            lightIcon.classList.remove('hidden');
            darkIcon.classList.add('hidden');
        }
    }

    themeToggle.addEventListener('click', () => {
        const currentTheme = body.classList.contains('light') ? 'dark' : 'light';
        body.classList.remove('light', 'dark');
        body.classList.add(currentTheme);
        localStorage.setItem('theme', currentTheme);
        updateThemeIcons(currentTheme);
    });

    // --- Movie Fetching Logic ---
    async function fetchMovies(query = '') {
        loadingSpinner.classList.remove('hidden');
        movieGrid.innerHTML = '';
        noResultsMessage.classList.add('hidden');

        let url;
        if (query) {
            url = `https://api.themoviedb.org/3/search/multi?api_key=${API_KEY}&language=en-US&query=${query}&page=1`;
        } else {
            url = `https://api.themoviedb.org/3/trending/all/day?api_key=${API_KEY}&language=en-US`;
        }

        try {
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.results && data.results.length > 0) {
                displayMovies(data.results);
            } else {
                noResultsMessage.classList.remove('hidden');
            }
        } catch (error) {
            console.error('Failed to fetch movies:', error);
            noResultsMessage.innerHTML = '<p>Error fetching movies. Please check your API key.</p>';
            noResultsMessage.classList.remove('hidden');
        } finally {
            loadingSpinner.classList.add('hidden');
        }
    }

    function displayMovies(media) {
        movieGrid.innerHTML = '';
        media.forEach(item => {
            const movieCard = document.createElement('div');
            movieCard.classList.add('movie-card');
            movieCard.dataset.movieId = item.id;
            movieCard.dataset.mediaType = item.media_type;
            
            const posterUrl = item.poster_path ? `${POSTER_BASE_URL}${item.poster_path}` : 'https://placehold.co/400x600/ccc/333?text=Poster+Not+Found';

            movieCard.innerHTML = `
                <img src="${posterUrl}" alt="${item.title || item.name}">
            `;
            movieGrid.appendChild(movieCard);
        });
    }

    // --- Search Form Listener ---
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchInput.value.trim();
        fetchMovies(query);
    });

    // --- Embed Player Logic (Replaces the modal) ---
    movieGrid.addEventListener('click', (e) => {
        const movieCard = e.target.closest('.movie-card');
        if (!movieCard) return;

        const movieId = movieCard.dataset.movieId;
        const mediaType = movieCard.dataset.mediaType;
        if (!movieId || !mediaType) return;
        
        // Hide the main content
        document.querySelector('main').classList.add('hidden');
        document.querySelector('header').classList.add('hidden');
        
        // Create a new container for the player
        const playerContainer = document.createElement('div');
        playerContainer.id = 'player-container';
        playerContainer.style.width = '100%';
        playerContainer.style.height = '100vh';
        playerContainer.style.backgroundColor = '#000';
        playerContainer.style.position = 'absolute';
        playerContainer.style.top = '0';
        playerContainer.style.left = '0';
        playerContainer.style.zIndex = '9999';

        const embedPlayer = document.createElement('iframe');
        embedPlayer.style.width = '100%';
        embedPlayer.style.height = '100%';
        embedPlayer.style.border = 'none';
        embedPlayer.allowFullscreen = true;

        let embedUrl;
        if (mediaType === 'movie') {
            embedUrl = `https://vidfast.pro/movie/${movieId}?autoPlay=true`;
        } else if (mediaType === 'tv') {
            // NOTE: TV shows require season and episode. Since this data isn't in the API response,
            // we will use a default of season 1, episode 1.
            embedUrl = `https://vidfast.pro/tv/${movieId}/1/1?autoPlay=true`;
        }
        
        embedPlayer.src = embedUrl;
        playerContainer.appendChild(embedPlayer);
        document.body.appendChild(playerContainer);

        // Add a back button to return to the home page
        const backBtn = document.createElement('button');
        backBtn.innerText = 'Back to Home';
        backBtn.style.position = 'absolute';
        backBtn.style.top = '20px';
        backBtn.style.left = '20px';
        backBtn.style.zIndex = '10000';
        backBtn.style.padding = '10px 20px';
        backBtn.style.backgroundColor = '#ff6b6b';
        backBtn.style.color = '#fff';
        backBtn.style.border = 'none';
        backBtn.style.borderRadius = '5px';
        backBtn.style.cursor = 'pointer';

        backBtn.addEventListener('click', () => {
            playerContainer.remove();
            document.querySelector('main').classList.remove('hidden');
            document.querySelector('header').classList.remove('hidden');
        });

        playerContainer.appendChild(backBtn);
    });

    // --- Initial Fetch ---
    fetchMovies();
});