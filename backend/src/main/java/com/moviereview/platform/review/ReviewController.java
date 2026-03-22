package com.moviereview.platform.review;

import com.moviereview.platform.dto.review.ReviewResponse;
import com.moviereview.platform.dto.review.ReviewStatsResponse;
import com.moviereview.platform.dto.review.ReviewUpsertRequest;
import com.moviereview.platform.security.AppUserDetails;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/movies/{movieId}/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping
    public Page<ReviewResponse> getReviews(
        @PathVariable Long movieId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        return reviewService.getActiveReviews(movieId, pageable);
    }

    @GetMapping("/stats")
    public ReviewStatsResponse getReviewStats(@PathVariable Long movieId) {
        return reviewService.getReviewStats(movieId);
    }

    @PostMapping
    public ResponseEntity<ReviewResponse> createReview(
        @PathVariable Long movieId,
        @Valid @RequestBody ReviewUpsertRequest request,
        @AuthenticationPrincipal AppUserDetails user
    ) {
        ReviewResponse response = reviewService.createReview(movieId, user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/me")
    public ReviewResponse updateMyReview(
        @PathVariable Long movieId,
        @Valid @RequestBody ReviewUpsertRequest request,
        @AuthenticationPrincipal AppUserDetails user
    ) {
        return reviewService.updateOwnReview(movieId, user.getId(), request);
    }

    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteMyReview(
        @PathVariable Long movieId,
        @AuthenticationPrincipal AppUserDetails user
    ) {
        reviewService.deleteOwnReview(movieId, user.getId());
        return ResponseEntity.noContent().build();
    }
}
