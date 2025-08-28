package com.seniclass.server.domain.lecture.dto.response;

import com.seniclass.server.domain.lecture.domain.Assignment;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;
import lombok.Builder;

@Builder
@Schema(description = "과제 응답")
public record AssignmentResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "과제 ID", example = "1")
                Long id,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "제목",
                        example = "자바 기초 과제")
                String title,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "내용",
                        example = "자바의 기본 문법을 활용하여 간단한 프로그램을 작성하세요.")
                String content,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "파일 링크",
                        example = "https://s3.ap-northeast-2.amazonaws.com/...")
                String fileDownloadLink,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "마감일",
                        example = "2025-03-31")
                LocalDate dueDate,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의 ID", example = "1")
                Long lectureId) {
    public static AssignmentResponse from(Assignment assignment, String fileDownloadLink) {
        return AssignmentResponse.builder()
                .id(assignment.getId())
                .title(assignment.getName())
                .content(assignment.getInstruction())
                .fileDownloadLink(fileDownloadLink)
                .dueDate(assignment.getDueDateTime().toLocalDate())
                .lectureId(assignment.getLecture().getId())
                .build();
    }
}
