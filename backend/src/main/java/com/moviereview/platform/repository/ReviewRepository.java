package com.moviereview.platform.repository;

import com.moviereview.platform.entity.Review;
import com.moviereview.platform.entity.ReviewStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    Optional<Review> findByMovieIdAndUserId(Long movieId, Long userId);

    Page<Review> findByMovieIdAndStatusOrderByCreatedAtDesc(Long movieId, ReviewStatus status, Pageable pageable);

    @Query("""
        select coalesce(avg(r.rating), 0), count(r)
        from Review r
        where r.movie.id = :movieId and r.status = com.moviereview.platform.entity.ReviewStatus.ACTIVE
        """)
    List<Object[]> getReviewStats(@Param("movieId") Long movieId);
}
