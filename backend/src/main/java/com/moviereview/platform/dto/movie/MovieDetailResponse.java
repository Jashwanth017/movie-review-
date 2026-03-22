package com.moviereview.platform.dto.movie;

import java.time.LocalDateTime;
import java.util.Set;

public record MovieDetailResponse(
    Long id,
    String title,
    String description,
    Integer releaseYear,
    String language,
    Integer runtimeMinutes,
    String posterUrl,
    String trailerUrl,
    LocalDateTime createdAt,
    LocalDateTime updatedAt,
    Set<String> genres
) {
}
