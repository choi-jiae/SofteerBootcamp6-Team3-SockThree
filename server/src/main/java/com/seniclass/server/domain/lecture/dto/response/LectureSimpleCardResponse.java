package com.seniclass.server.domain.lecture.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

@Schema(description = "강의 간단 카드 응답")
public record LectureSimpleCardResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의 ID", example = "1")
                Long LectureId,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "미리 서명된 이미지 URL",
                        example = "https://s3.ap-northeast-2.amazonaws.com/...")
                String presignedImageURL,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강사명", example = "김선생")
                String teacherName,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의명", example = "자바 기초")
                String lectureName,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "업로드 요일 목록",
                        example = "[\"MONDAY\", \"WEDNESDAY\"]")
                List<DayOfWeek> uploadDateList,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "평균 평점", example = "4.5")
                Double averageRating,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "리뷰 수", example = "120")
                Integer reviewCount,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "수강료",
                        example = "550000")
                Integer fee,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "강좌 시작일",
                        example = "2025-01-01")
                LocalDate startDate,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "강좌 종료일",
                        example = "2025-06-30")
                LocalDate endDate) {

    public static LectureSimpleCardResponse of(
            Long lectureId,
            String presignedImageURL,
            String teacherName,
            String lectureName,
            List<DayOfWeek> uploadDateList,
            Double averageRating,
            Integer reviewCount,
            Integer fee,
            LocalDate startDate,
            LocalDate endDate) {
        return new LectureSimpleCardResponse(
                lectureId,
                presignedImageURL,
                teacherName,
                lectureName,
                uploadDateList,
                averageRating,
                reviewCount,
                fee,
                startDate,
                endDate);
    }
}
