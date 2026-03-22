package com.moviereview.platform.dto.review;

public record ReviewStatsResponse(
    double averageRating,
    long reviewCount
) {
}
