// Horror movies database with ratings
const horrorMovies = [
    {
        title: "The Exorcist",
        year: 1973,
        ratings: {
            overall: 9.5,
            tension: 9.0,
            jumpscares: 6.0,
            gore: 7.5,
            disturbing: 10.0
        }
    },
    {
        title: "Hereditary",
        year: 2018,
        ratings: {
            overall: 9.0,
            tension: 9.5,
            jumpscares: 7.0,
            gore: 8.0,
            disturbing: 9.5
        }
    },
    {
        title: "The Conjuring",
        year: 2013,
        ratings: {
            overall: 8.5,
            tension: 9.0,
            jumpscares: 8.5,
            gore: 4.0,
            disturbing: 7.0
        }
    },
    {
        title: "The Texas Chain Saw Massacre",
        year: 1974,
        ratings: {
            overall: 8.5,
            tension: 8.5,
            jumpscares: 6.5,
            gore: 7.0,
            disturbing: 9.0
        }
    },
    {
        title: "The Thing",
        year: 1982,
        ratings: {
            overall: 9.0,
            tension: 9.0,
            jumpscares: 7.0,
            gore: 9.5,
            disturbing: 8.0
        }
    },
    {
        title: "It Follows",
        year: 2014,
        ratings: {
            overall: 8.0,
            tension: 9.0,
            jumpscares: 5.0,
            gore: 4.5,
            disturbing: 8.5
        }
    },
    {
        title: "A Nightmare on Elm Street",
        year: 1984,
        ratings: {
            overall: 8.5,
            tension: 8.0,
            jumpscares: 7.5,
            gore: 7.5,
            disturbing: 8.5
        }
    },
    {
        title: "Halloween",
        year: 1978,
        ratings: {
            overall: 8.5,
            tension: 9.0,
            jumpscares: 6.0,
            gore: 5.0,
            disturbing: 7.5
        }
    },
    {
        title: "The Shining",
        year: 1980,
        ratings: {
            overall: 9.5,
            tension: 9.5,
            jumpscares: 5.5,
            gore: 6.0,
            disturbing: 9.0
        }
    },
    {
        title: "Midsommar",
        year: 2019,
        ratings: {
            overall: 8.0,
            tension: 8.0,
            jumpscares: 3.0,
            gore: 8.5,
            disturbing: 9.0
        }
    },
    {
        title: "Alien",
        year: 1979,
        ratings: {
            overall: 9.0,
            tension: 10.0,
            jumpscares: 7.5,
            gore: 8.0,
            disturbing: 7.5
        }
    },
    {
        title: "The Descent",
        year: 2005,
        ratings: {
            overall: 8.0,
            tension: 9.5,
            jumpscares: 8.0,
            gore: 8.5,
            disturbing: 7.5
        }
    }
];

// Rating criteria labels
const ratingCriteria = {
    overall: "Overall",
    tension: "Tension",
    jumpscares: "Jumpscares",
    gore: "Gore/Body Horror",
    disturbing: "Disturbing"
};

// Function to get color class based on rating value
function getRatingClass(value) {
    if (value <= 3) return 'low';
    if (value <= 6) return 'medium';
    if (value <= 8) return 'high';
    return 'very-high';
}

// Function to create a rating bar element
function createRatingBar(name, value) {
    const percentage = (value / 10) * 100;
    const colorClass = getRatingClass(value);

    return `
        <div class="rating-row">
            <div class="rating-label">
                <span class="rating-name">${name}</span>
                <span class="rating-value">${value.toFixed(1)}/10</span>
            </div>
            <div class="rating-bar-container">
                <div class="rating-bar ${colorClass}" style="width: ${percentage}%"></div>
            </div>
        </div>
    `;
}

// Function to create a movie card
function createMovieCard(movie) {
    const ratingsHTML = Object.entries(movie.ratings)
        .map(([key, value]) => createRatingBar(ratingCriteria[key], value))
        .join('');

    return `
        <div class="movie-card">
            <div class="movie-header">
                <h2 class="movie-title">${movie.title}</h2>
                <p class="movie-year">${movie.year}</p>
            </div>
            <div class="ratings">
                ${ratingsHTML}
            </div>
        </div>
    `;
}

// Function to render all movies
function renderMovies() {
    const container = document.getElementById('movies-container');
    const moviesHTML = horrorMovies
        .map(movie => createMovieCard(movie))
        .join('');

    container.innerHTML = moviesHTML;
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    renderMovies();
});
