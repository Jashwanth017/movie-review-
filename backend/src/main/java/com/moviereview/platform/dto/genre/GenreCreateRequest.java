package com.moviereview.platform.dto.genre;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GenreCreateRequest(
    @NotBlank(message = "name is required")
    @Size(max = 80, message = "name must be at most 80 characters")
    String name
) {
}
