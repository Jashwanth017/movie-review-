package com.moviereview.platform.dto.review;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ReviewUpsertRequest(
    @NotNull(message = "rating is required")
    @Min(value = 1, message = "rating must be at least 1")
    @Max(value = 10, message = "rating must be at most 10")
    Short rating,
    @NotBlank(message = "reviewText is required")
    @Size(min = 20, max = 2000, message = "reviewText must be between 20 and 2000 characters")
    String reviewText
) {
}
