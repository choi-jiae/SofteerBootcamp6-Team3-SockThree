package com.seniclass.server.domain.lecture.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AssignmentSubmissionCreateRequest(
        @NotNull(message = "과제 ID는 필수입니다.") Long assignmentId,
        @NotBlank(message = "과제 내용은 필수입니다.") String content) {}
