package com.seniclass.server.domain.lecture.dto.response;

import com.seniclass.server.domain.lecture.domain.Assignment;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;

@Builder
@Schema(description = "과제 간단한 정보 응답")
public record AssignmentSimpleResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의 ID") Long lectureId,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "과제 ID") Long id,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "제목") String title,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "파일 키") String fileKey) {
    public static AssignmentSimpleResponse from(Assignment assignment) {
        return AssignmentSimpleResponse.builder()
                .lectureId(assignment.getLecture().getId())
                .id(assignment.getId())
                .title(assignment.getName())
                .fileKey(assignment.getFileKey())
                .build();
    }
}
