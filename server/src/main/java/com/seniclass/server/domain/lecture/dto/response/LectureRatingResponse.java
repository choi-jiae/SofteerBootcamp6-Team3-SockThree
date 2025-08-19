package com.seniclass.server.domain.lecture.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의 평점 응답")
public record LectureRatingResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의 ID", example = "1")
                Long lectureId,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "평균 평점 (0.0 ~ 5.0)",
                        example = "4.2")
                Double averageRating) {

    public static LectureRatingResponse of(Long lectureId, Double averageRating) {
        return new LectureRatingResponse(lectureId, averageRating);
    }
}
