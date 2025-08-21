package com.seniclass.server.domain.lecture.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Schema(description = "과제 생성 요청 DTO")
public record AssignmentCreateRequest(
        @NotNull(message = "강좌 ID는 필수입니다.") @Schema(description = "강좌 ID", example = "1")
                Long lectureId,
        @NotBlank(message = "과제 제목은 필수입니다.") @Schema(description = "과제 제목", example = "자바 기초 과제")
                String title,
        @NotBlank(message = "과제 내용은 필수입니다.")
                @Schema(description = "과제 내용", example = "자바 기초에 대한 과제입니다.")
                String content,
        @NotNull(message = "마감 기한은 필수입니다.")
                @Schema(description = "마감 기한", example = "2025-12-31T23:59:59")
                LocalDateTime dueDateTime) {}
