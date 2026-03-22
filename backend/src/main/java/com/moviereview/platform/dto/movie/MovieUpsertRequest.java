package com.moviereview.platform.dto.movie;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.Set;

public record MovieUpsertRequest(
    @NotBlank(message = "title is required")
    @Size(max = 255, message = "title must be at most 255 characters")
    String title,
    @Size(max = 5000, message = "description must be at most 5000 characters")
    String description,
    @NotNull(message = "releaseYear is required")
    @Min(value = 1888, message = "releaseYear must be greater than or equal to 1888")
    @Max(value = 2100, message = "releaseYear must be less than or equal to 2100")
    Integer releaseYear,
    @Size(max = 80, message = "language must be at most 80 characters")
    String language,
    @Positive(message = "runtimeMinutes must be positive")
    Integer runtimeMinutes,
    String posterUrl,
    String trailerUrl,
    Set<Long> genreIds
) {
}
