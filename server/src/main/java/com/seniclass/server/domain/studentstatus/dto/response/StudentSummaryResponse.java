package com.seniclass.server.domain.studentstatus.dto.response;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "강사용 수강생 목록 조회 응답")
public record StudentSummaryResponse(
        @Schema(description = "수강생 ID", example = "1", requiredMode = REQUIRED) Long studentId,
        @Schema(description = "수강생 이름", example = "김시니어", requiredMode = REQUIRED)
                String studentName,
        @Schema(description = "동영상 진도율 (%)", example = "75.5", requiredMode = REQUIRED)
                Double videoProgressRate,
        @Schema(description = "과제 진행률 (%)", example = "80.0", requiredMode = REQUIRED)
                Double assignmentProgressRate) {}
