package com.moviereview.platform.movie;

import com.moviereview.platform.dto.movie.MovieDetailResponse;
import com.moviereview.platform.dto.movie.MovieSummaryResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/movies")
public class MovieController {

    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping
    public Page<MovieSummaryResponse> getMovies(
        @RequestParam(required = false) String query,
        @RequestParam(required = false) Long genreId,
        @RequestParam(required = false) Integer year,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "3") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        return movieService.getMovies(query, genreId, year, pageable);
    }

    @GetMapping("/{movieId}")
    public MovieDetailResponse getMovieById(@PathVariable Long movieId) {
        return movieService.getMovieById(movieId);
    }
}
