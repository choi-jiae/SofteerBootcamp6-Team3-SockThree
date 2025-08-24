package com.seniclass.server.domain.teacher.dto.response;

import com.seniclass.server.domain.student.enums.Gender;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "강사 정보 응답")
public record TeacherInfoResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강사 ID") Long id,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "이름") String name,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "이메일") String email,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "나이") Integer age,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "성별") Gender gender,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "소개") String instruction,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "프로필 이미지")
                String imagePresignedURL,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "경력 목록")
                List<CareerResponse> careers) {}
