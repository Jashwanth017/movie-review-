package com.moviereview.platform.dto.review;

import java.time.LocalDateTime;

public record ReviewResponse(
    Long id,
    Long movieId,
    Long userId,
    String userName,
    Short rating,
    String reviewText,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
}
