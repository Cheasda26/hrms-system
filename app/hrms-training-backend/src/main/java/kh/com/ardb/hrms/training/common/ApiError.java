package kh.com.ardb.hrms.training.common;

/**
 * Standard API error payload matching components.schemas.Error in specs/_templates/api.openapi.yaml.
 */
public record ApiError(String code, String message) {}
