package kh.com.ardb.hrms.host.auth.dto;

public record LoginResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        AuthUserDto user) {}
