package kh.com.ardb.hrms.host.auth.dto;

import java.util.List;

public record AuthUserDto(
        String id,
        String username,
        String fullName,
        List<String> roles,
        List<String> permissions) {}
