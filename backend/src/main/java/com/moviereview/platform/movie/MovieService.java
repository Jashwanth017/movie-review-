package com.moviereview.platform.movie;

import com.moviereview.platform.dto.movie.MovieDetailResponse;
import com.moviereview.platform.dto.movie.MovieSummaryResponse;
import com.moviereview.platform.dto.movie.MovieUpsertRequest;
import com.moviereview.platform.entity.Genre;
import com.moviereview.platform.entity.Movie;
import com.moviereview.platform.exception.BadRequestException;
import com.moviereview.platform.exception.ResourceNotFoundException;
import com.moviereview.platform.repository.GenreRepository;
import com.moviereview.platform.repository.MovieRepository;
import jakarta.persistence.criteria.JoinType;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MovieService {

    private final MovieRepository movieRepository;
    private final GenreRepository genreRepository;

    public MovieService(MovieRepository movieRepository, GenreRepository genreRepository) {
        this.movieRepository = movieRepository;
        this.genreRepository = genreRepository;
    }

    @Transactional
    public MovieDetailResponse createMovie(MovieUpsertRequest request) {
        Movie movie = new Movie();
        apply(movie, request);
        Movie saved = movieRepository.save(movie);
        return toDetailResponse(saved);
    }

    @Transactional
    public MovieDetailResponse updateMovie(Long movieId, MovieUpsertRequest request) {
        Movie movie = movieRepository
            .findByIdAndDeletedFalse(movieId)
            .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + movieId));

        apply(movie, request);
        Movie updated = movieRepository.save(movie);
        return toDetailResponse(updated);
    }

    @Transactional
    public void deleteMovie(Long movieId) {
        Movie movie = movieRepository
            .findByIdAndDeletedFalse(movieId)
            .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + movieId));
        movie.setDeleted(true);
        movie.setDeletedAt(LocalDateTime.now());
        movieRepository.save(movie);
    }

    @Transactional
    public MovieDetailResponse restoreMovie(Long movieId) {
        Movie movie = movieRepository
            .findById(movieId)
            .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + movieId));
        if (!movie.isDeleted()) {
            throw new BadRequestException("Movie is already active");
        }
        movie.setDeleted(false);
        movie.setDeletedAt(null);
        return toDetailResponse(movieRepository.save(movie));
    }

    @Transactional(readOnly = true)
    public Page<MovieSummaryResponse> getMovies(String query, Long genreId, Integer year, Pageable pageable) {
        Specification<Movie> specification = Specification.where((root, cq, cb) -> cb.isFalse(root.get("deleted")));

        if (query != null && !query.isBlank()) {
            String normalized = query.trim().toLowerCase(Locale.ROOT);
            specification = specification.and((root, cq, cb) -> cb.like(cb.lower(root.get("title")), "%" + normalized + "%"));
        }

        if (year != null) {
            specification = specification.and((root, cq, cb) -> cb.equal(root.get("releaseYear"), year));
        }

        if (genreId != null) {
            specification = specification.and((root, cq, cb) -> {
                cq.distinct(true);
                return cb.equal(root.join("genres", JoinType.INNER).get("id"), genreId);
            });
        }

        return movieRepository.findAll(specification, pageable).map(this::toSummaryResponse);
    }

    @Transactional(readOnly = true)
    public MovieDetailResponse getMovieById(Long movieId) {
        Movie movie = movieRepository
            .findByIdAndDeletedFalse(movieId)
            .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + movieId));
        return toDetailResponse(movie);
    }

    private void apply(Movie movie, MovieUpsertRequest request) {
        movie.setTitle(request.title().trim());
        movie.setDescription(trimToNull(request.description()));
        movie.setReleaseYear(request.releaseYear());
        movie.setLanguage(trimToNull(request.language()));
        movie.setRuntimeMinutes(request.runtimeMinutes());
        movie.setPosterUrl(trimToNull(request.posterUrl()));
        movie.setTrailerUrl(trimToNull(request.trailerUrl()));
        movie.setGenres(resolveGenres(request.genreIds()));
        if (movie.getId() == null) {
            movie.setDeleted(false);
            movie.setDeletedAt(null);
        }
    }

    private Set<Genre> resolveGenres(Set<Long> genreIds) {
        if (genreIds == null || genreIds.isEmpty()) {
            return new HashSet<>();
        }

        List<Genre> genres = genreRepository.findAllById(genreIds);
        if (genres.size() != genreIds.size()) {
            throw new BadRequestException("One or more genreIds are invalid");
        }

        return new HashSet<>(genres);
    }

    private MovieSummaryResponse toSummaryResponse(Movie movie) {
        return new MovieSummaryResponse(
            movie.getId(),
            movie.getTitle(),
            movie.getReleaseYear(),
            movie.getLanguage(),
            movie.getRuntimeMinutes(),
            movie.getPosterUrl(),
            movie.getTrailerUrl(),
            movie.getCreatedAt(),
            movie.getUpdatedAt(),
            mapGenreNames(movie)
        );
    }

    private MovieDetailResponse toDetailResponse(Movie movie) {
        return new MovieDetailResponse(
            movie.getId(),
            movie.getTitle(),
            movie.getDescription(),
            movie.getReleaseYear(),
            movie.getLanguage(),
            movie.getRuntimeMinutes(),
            movie.getPosterUrl(),
            movie.getTrailerUrl(),
            movie.getCreatedAt(),
            movie.getUpdatedAt(),
            mapGenreNames(movie)
        );
    }

    private Set<String> mapGenreNames(Movie movie) {
        return movie.getGenres().stream().map(Genre::getName).collect(Collectors.toSet());
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
