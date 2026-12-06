package com.smartcareer.backend.security;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private static final Logger logger = LoggerFactory.getLogger(JwtService.class);

    // Development-only fallback secret (>= 32 bytes) used strictly when no environment variable is provided in non-production.
    private static final String DEV_FALLBACK_SECRET =
            "SmartCareerGuidanceSystemDevSecretKeyNotForProductionUseOnlyAtLeast32BytesLong!";

    // Token valid for 24 hours
    private static final long EXPIRATION_TIME = 1000 * 60 * 60 * 24;

    private final SecretKey signingKey;

    public JwtService() {
        this(null, "default");
    }

    public JwtService(
            @Value("${app.jwt.secret:${JWT_SECRET:}}") String configuredSecret,
            @Value("${spring.profiles.active:default}") String activeProfile) {

        String secret = configuredSecret != null ? configuredSecret.trim() : "";
        boolean isProduction = "prod".equalsIgnoreCase(activeProfile) || "production".equalsIgnoreCase(activeProfile);

        if (secret.isEmpty()) {
            if (isProduction) {
                throw new IllegalStateException(
                        "CRITICAL SECURITY CONFIGURATION ERROR: JWT signing secret must be provided in production via environment variable JWT_SECRET or app.jwt.secret (minimum 32 characters / 256 bits).");
            }
            logger.warn("SECURITY WARNING: No JWT secret configured. Using development fallback signing key. DO NOT deploy with this key!");
            secret = DEV_FALLBACK_SECRET;
        } else if (secret.length() < 32) {
            if (isProduction) {
                throw new IllegalStateException(
                        "CRITICAL SECURITY CONFIGURATION ERROR: Production JWT signing secret is too short (current: " + secret.length() + " chars; minimum 32 characters / 256 bits required for HMAC-SHA256).");
            }
            logger.warn("SECURITY WARNING: Configured JWT secret is shorter than 32 characters. Padding for development mode.");
            secret = String.format("%-32s", secret).replace(' ', '0');
        }

        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    private SecretKey getSigningKey() {
        return this.signingKey;
    }

    public String generateToken(Long studentId, String identifier) {
        return generateToken(studentId, identifier, "STUDENT");
    }

    public String generateToken(Long userId, String identifier, String role) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + EXPIRATION_TIME);

        return Jwts.builder()
                .subject(identifier)
                .claim("studentId", userId)
                .claim("userId", userId)
                .claim("role", role)
                .issuedAt(now)
                .expiration(expiration)
                .signWith(getSigningKey())
                .compact();
    }

    public String extractIdentifier(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.getSubject();
    }

    public Long extractStudentId(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("studentId", Long.class);
    }

    public String extractRole(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("role", String.class);
    }

    public Long extractUserId(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        Long userId = claims.get("userId", Long.class);
        return userId != null ? userId : claims.get("studentId", Long.class);
    }

    private final java.util.Set<String> consumedResetTokens = java.util.concurrent.ConcurrentHashMap.newKeySet();

    public String generatePasswordResetToken(Long studentId, String identifier) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + 1000 * 60 * 15); // 15 minutes
        String tokenId = java.util.UUID.randomUUID().toString();
        return Jwts.builder()
                .id(tokenId)
                .subject(identifier.trim().toLowerCase())
                .claim("studentId", studentId)
                .claim("purpose", "PASSWORD_RESET")
                .issuedAt(now)
                .expiration(expiration)
                .signWith(getSigningKey())
                .compact();
    }

    public boolean validatePasswordResetToken(String token, String identifier) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            String tokenId = claims.getId();
            if (tokenId != null && consumedResetTokens.contains(tokenId)) {
                return false;
            }
            if (consumedResetTokens.contains(token)) {
                return false;
            }
            String sub = claims.getSubject();
            String purpose = claims.get("purpose", String.class);
            return "PASSWORD_RESET".equals(purpose) && sub != null && sub.equalsIgnoreCase(identifier.trim());
        } catch (Exception e) {
            return false;
        }
    }

    public void invalidatePasswordResetToken(String token) {
        if (token == null || token.isBlank()) return;
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            String tokenId = claims.getId();
            if (tokenId != null) {
                consumedResetTokens.add(tokenId);
            }
        } catch (Exception ignored) {
        }
        consumedResetTokens.add(token);
    }

    private final java.util.Set<String> consumedAuthTokens = java.util.concurrent.ConcurrentHashMap.newKeySet();

    public String generatePasswordChangeAuthToken(Long userId, String identifier) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + 1000 * 60 * 15); // 15 minutes
        String tokenId = java.util.UUID.randomUUID().toString();
        return Jwts.builder()
                .id(tokenId)
                .subject(identifier != null ? identifier.trim().toLowerCase() : String.valueOf(userId))
                .claim("userId", userId)
                .claim("studentId", userId)
                .claim("purpose", "PASSWORD_CHANGE")
                .issuedAt(now)
                .expiration(expiration)
                .signWith(getSigningKey())
                .compact();
    }

    public boolean validatePasswordChangeAuthToken(String token, Long expectedUserId) {
        if (token == null || token.isBlank() || expectedUserId == null) return false;
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            String tokenId = claims.getId();
            if (tokenId != null && consumedAuthTokens.contains(tokenId)) {
                return false;
            }
            if (consumedAuthTokens.contains(token)) {
                return false;
            }
            Long tokenUserId = claims.get("userId", Long.class);
            if (tokenUserId == null) {
                tokenUserId = claims.get("studentId", Long.class);
            }
            String purpose = claims.get("purpose", String.class);
            return "PASSWORD_CHANGE".equals(purpose) && tokenUserId != null && tokenUserId.equals(expectedUserId);
        } catch (Exception e) {
            return false;
        }
    }

    public void invalidatePasswordChangeAuthToken(String token) {
        if (token == null || token.isBlank()) return;
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            String tokenId = claims.getId();
            if (tokenId != null) {
                consumedAuthTokens.add(tokenId);
            }
        } catch (Exception ignored) {
        }
        consumedAuthTokens.add(token);
    }
}