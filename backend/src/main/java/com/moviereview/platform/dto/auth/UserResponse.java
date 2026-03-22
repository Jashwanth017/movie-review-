package com.moviereview.platform.dto.auth;

import java.util.Set;

public record UserResponse(
    Long id,
    String name,
    String email,
    Set<String> roles
) {
}
