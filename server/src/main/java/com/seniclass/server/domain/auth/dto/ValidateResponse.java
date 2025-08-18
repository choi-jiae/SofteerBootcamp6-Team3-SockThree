package com.seniclass.server.domain.auth.dto;

import com.seniclass.server.domain.auth.enums.UserRole;
import io.swagger.v3.oas.annotations.media.Schema;

public record ValidateResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) UserRole role) {}
