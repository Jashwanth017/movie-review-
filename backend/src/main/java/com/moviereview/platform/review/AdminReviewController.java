package com.moviereview.platform.review;

import com.moviereview.platform.dto.review.ReviewResponse;
import com.moviereview.platform.security.AppUserDetails;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/reviews")
@PreAuthorize("hasRole('ADMIN')")
public class AdminReviewController {

    private final ReviewService reviewService;

    public AdminReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PatchMapping("/{reviewId}/hide")
    public ReviewResponse hideReview(@PathVariable Long reviewId, @AuthenticationPrincipal AppUserDetails admin) {
        return reviewService.hideReview(reviewId, admin.getId());
    }

    @PatchMapping("/{reviewId}/unhide")
    public ReviewResponse unhideReview(@PathVariable Long reviewId, @AuthenticationPrincipal AppUserDetails admin) {
        return reviewService.unhideReview(reviewId, admin.getId());
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> hardDeleteReview(@PathVariable Long reviewId) {
        reviewService.hardDeleteReview(reviewId);
        return ResponseEntity.noContent().build();
    }
}
