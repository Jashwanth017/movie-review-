package com.moviereview.platform.genre;

import com.moviereview.platform.dto.genre.GenreResponse;
import com.moviereview.platform.dto.genre.GenreCreateRequest;
import com.moviereview.platform.dto.genre.GenreUpdateRequest;
import com.moviereview.platform.entity.Genre;
import com.moviereview.platform.exception.BadRequestException;
import com.moviereview.platform.exception.ResourceNotFoundException;
import com.moviereview.platform.repository.GenreRepository;
import com.moviereview.platform.repository.MovieRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GenreService {

    private final GenreRepository genreRepository;
    private final MovieRepository movieRepository;

    public GenreService(GenreRepository genreRepository, MovieRepository movieRepository) {
        this.genreRepository = genreRepository;
        this.movieRepository = movieRepository;
    }

    @Transactional(readOnly = true)
    public List<GenreResponse> getAllGenres() {
        return genreRepository
            .findAllByOrderByNameAsc()
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public GenreResponse createGenre(GenreCreateRequest request) {
        String normalizedName = normalizeName(request.name());
        if (genreRepository.existsByNameIgnoreCase(normalizedName)) {
            throw new BadRequestException("Genre already exists");
        }

        Genre genre = new Genre();
        genre.setName(normalizedName);
        return toResponse(genreRepository.save(genre));
    }

    @Transactional
    public GenreResponse updateGenre(Long genreId, GenreUpdateRequest request) {
        Genre genre = genreRepository
            .findById(genreId)
            .orElseThrow(() -> new ResourceNotFoundException("Genre not found with id: " + genreId));

        String normalizedName = normalizeName(request.name());
        if (genreRepository.existsByNameIgnoreCaseAndIdNot(normalizedName, genreId)) {
            throw new BadRequestException("Genre already exists");
        }

        genre.setName(normalizedName);
        return toResponse(genreRepository.save(genre));
    }

    @Transactional
    public void deleteGenre(Long genreId) {
        Genre genre = genreRepository
            .findById(genreId)
            .orElseThrow(() -> new ResourceNotFoundException("Genre not found with id: " + genreId));

        if (movieRepository.existsByGenres_IdAndDeletedFalse(genreId)) {
            throw new BadRequestException("Genre is used by active movies and cannot be deleted");
        }

        genreRepository.delete(genre);
    }

    private GenreResponse toResponse(Genre genre) {
        return new GenreResponse(genre.getId(), genre.getName());
    }

    private String normalizeName(String name) {
        String trimmed = name == null ? "" : name.trim();
        if (trimmed.isBlank()) {
            throw new BadRequestException("Genre name must not be blank");
        }
        return trimmed;
    }
}
