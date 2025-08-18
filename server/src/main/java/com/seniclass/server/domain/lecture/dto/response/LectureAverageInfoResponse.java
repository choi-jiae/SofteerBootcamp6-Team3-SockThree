package com.seniclass.server.domain.lecture.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "강의 평균 정보 응답")
public record LectureAverageInfoResponse(
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "하위 카테고리 ID",
                        example = "1")
                Long subCategoryId,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "하위 카테고리명",
                        example = "골프")
                String subCategoryName,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "평균 최대 수강생",
                        example = "50")
                Integer averageMaxStudent,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "평균 수강료",
                        example = "100000")
                Integer averageFee) {
    public static LectureAverageInfoResponse of(
            Long subCategoryId,
            String subCategoryName,
            Integer averageMaxStudent,
            Integer averageFee) {
        return new LectureAverageInfoResponse(
                subCategoryId, subCategoryName, averageMaxStudent, averageFee);
    }
}
