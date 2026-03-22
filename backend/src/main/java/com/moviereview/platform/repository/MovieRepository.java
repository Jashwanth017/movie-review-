package com.moviereview.platform.repository;

import com.moviereview.platform.entity.Movie;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface MovieRepository extends JpaRepository<Movie, Long>, JpaSpecificationExecutor<Movie> {

    Optional<Movie> findByIdAndDeletedFalse(Long id);

    boolean existsByGenres_IdAndDeletedFalse(Long genreId);
}
