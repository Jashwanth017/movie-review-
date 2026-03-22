package com.moviereview.platform.review;

import com.moviereview.platform.dto.review.ReviewResponse;
import com.moviereview.platform.dto.review.ReviewStatsResponse;
import com.moviereview.platform.dto.review.ReviewUpsertRequest;
import com.moviereview.platform.entity.Movie;
import com.moviereview.platform.entity.Review;
import com.moviereview.platform.entity.ReviewStatus;
import com.moviereview.platform.entity.User;
import com.moviereview.platform.exception.BadRequestException;
import com.moviereview.platform.exception.ResourceNotFoundException;
import com.moviereview.platform.repository.MovieRepository;
import com.moviereview.platform.repository.ReviewRepository;
import com.moviereview.platform.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final MovieRepository movieRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository, MovieRepository movieRepository, UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.movieRepository = movieRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ReviewResponse createReview(Long movieId, Long userId, ReviewUpsertRequest request) {
        Movie movie = findActiveMovie(movieId);
        User user = findUser(userId);

        Review review = reviewRepository.findByMovieIdAndUserId(movieId, userId).orElse(null);
        if (review == null) {
            review = new Review();
            review.setMovie(movie);
            review.setUser(user);
        } else if (review.getStatus() != ReviewStatus.DELETED) {
            throw new BadRequestException("You have already submitted a review for this movie");
        }

        review.setRating(request.rating());
        review.setReviewText(request.reviewText().trim());
        review.setStatus(ReviewStatus.ACTIVE);
        review.setModeratedBy(null);
        review.setModeratedAt(null);

        Review saved = reviewRepository.save(review);
        return toResponse(saved);
    }

    @Transactional
    public ReviewResponse updateOwnReview(Long movieId, Long userId, ReviewUpsertRequest request) {
        findActiveMovie(movieId);

        Review review = reviewRepository
            .findByMovieIdAndUserId(movieId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found for this user and movie"));

        if (review.getStatus() != ReviewStatus.ACTIVE) {
            throw new BadRequestException("Only active reviews can be updated");
        }

        review.setRating(request.rating());
        review.setReviewText(request.reviewText().trim());

        return toResponse(reviewRepository.save(review));
    }

    @Transactional
    public void deleteOwnReview(Long movieId, Long userId) {
        Review review = reviewRepository
            .findByMovieIdAndUserId(movieId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found for this user and movie"));

        if (review.getStatus() == ReviewStatus.DELETED) {
            throw new BadRequestException("Review is already deleted");
        }

        review.setStatus(ReviewStatus.DELETED);
        reviewRepository.save(review);
    }

    @Transactional(readOnly = true)
    public Page<ReviewResponse> getActiveReviews(Long movieId, Pageable pageable) {
        findActiveMovie(movieId);
        return reviewRepository
            .findByMovieIdAndStatusOrderByCreatedAtDesc(movieId, ReviewStatus.ACTIVE, pageable)
            .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public ReviewStatsResponse getReviewStats(Long movieId) {
        findActiveMovie(movieId);
        List<Object[]> rows = reviewRepository.getReviewStats(movieId);
        Object[] stats = rows.isEmpty() ? new Object[] {0.0, 0L} : rows.get(0);
        double average = stats[0] instanceof Number n ? n.doubleValue() : 0.0;
        long count = stats[1] instanceof Number n ? n.longValue() : 0L;
        return new ReviewStatsResponse(average, count);
    }

    @Transactional
    public ReviewResponse hideReview(Long reviewId, Long adminUserId) {
        Review review = findReview(reviewId);
        if (review.getStatus() == ReviewStatus.DELETED) {
            throw new BadRequestException("Deleted review cannot be moderated");
        }
        User admin = findUser(adminUserId);
        review.setStatus(ReviewStatus.HIDDEN);
        review.setModeratedBy(admin);
        review.setModeratedAt(LocalDateTime.now());
        return toResponse(reviewRepository.save(review));
    }

    @Transactional
    public ReviewResponse unhideReview(Long reviewId, Long adminUserId) {
        Review review = findReview(reviewId);
        if (review.getStatus() == ReviewStatus.DELETED) {
            throw new BadRequestException("Deleted review cannot be moderated");
        }
        User admin = findUser(adminUserId);
        review.setStatus(ReviewStatus.ACTIVE);
        review.setModeratedBy(admin);
        review.setModeratedAt(LocalDateTime.now());
        return toResponse(reviewRepository.save(review));
    }

    @Transactional
    public void hardDeleteReview(Long reviewId) {
        Review review = findReview(reviewId);
        reviewRepository.delete(review);
    }

    private Movie findActiveMovie(Long movieId) {
        return movieRepository
            .findByIdAndDeletedFalse(movieId)
            .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + movieId));
    }

    private User findUser(Long userId) {
        return userRepository
            .findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
    }

    private Review findReview(Long reviewId) {
        return reviewRepository
            .findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + reviewId));
    }

    private ReviewResponse toResponse(Review review) {
        return new ReviewResponse(
            review.getId(),
            review.getMovie().getId(),
            review.getUser().getId(),
            review.getUser().getName(),
            review.getRating(),
            review.getReviewText(),
            review.getCreatedAt(),
            review.getUpdatedAt()
        );
    }
}
