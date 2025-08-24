package com.seniclass.server.domain.teacher.dto.response;

import com.seniclass.server.domain.teacher.enums.Type;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "경력 정보 응답")
public record CareerResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "경력 ID") Long id,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "경력명") String name,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "경력 타입") Type type) {}
