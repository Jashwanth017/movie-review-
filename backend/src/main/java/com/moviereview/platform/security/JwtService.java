package com.moviereview.platform.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private static final String TOKEN_TYPE_CLAIM = "token_type";
    private static final String ACCESS_TOKEN_TYPE = "access";
    private static final String REFRESH_TOKEN_TYPE = "refresh";

    private final SecretKey secretKey;
    private final long accessExpirationMs;
    private final long refreshExpirationMs;

    public JwtService(
        @Value("${app.security.jwt.secret}") String secret,
        @Value("${app.security.jwt.expiration-ms:86400000}") long accessExpirationMs,
        @Value("${app.security.jwt.refresh-expiration-ms:604800000}") long refreshExpirationMs
    ) {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessExpirationMs = accessExpirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    public String generateAccessToken(String subject, Map<String, Object> claims) {
        return generateToken(subject, claims, ACCESS_TOKEN_TYPE, accessExpirationMs);
    }

    public String generateRefreshToken(String subject) {
        return generateToken(subject, Map.of(), REFRESH_TOKEN_TYPE, refreshExpirationMs);
    }

    public String extractUsername(String token) {
        return extractClaims(token).getSubject();
    }

    public boolean isAccessTokenValid(String token, String expectedSubject) {
        return isTokenValid(token, expectedSubject, ACCESS_TOKEN_TYPE);
    }

    public boolean isRefreshTokenValid(String token, String expectedSubject) {
        return isTokenValid(token, expectedSubject, REFRESH_TOKEN_TYPE);
    }

    public long getAccessExpirationMs() {
        return accessExpirationMs;
    }

    public long getRefreshExpirationMs() {
        return refreshExpirationMs;
    }

    private String generateToken(String subject, Map<String, Object> claims, String tokenType, long expirationMs) {
        Instant now = Instant.now();
        return Jwts.builder()
            .subject(subject)
            .claims(claims)
            .claim(TOKEN_TYPE_CLAIM, tokenType)
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plusMillis(expirationMs)))
            .signWith(secretKey)
            .compact();
    }

    private boolean isTokenValid(String token, String expectedSubject, String expectedTokenType) {
        Claims claims = extractClaims(token);
        Object tokenType = claims.get(TOKEN_TYPE_CLAIM);
        return claims.getSubject().equals(expectedSubject)
            && claims.getExpiration().after(new Date())
            && expectedTokenType.equals(tokenType);
    }

    private Claims extractClaims(String token) throws JwtException {
        return Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
}
