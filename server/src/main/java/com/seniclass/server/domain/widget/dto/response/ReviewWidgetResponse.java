package com.seniclass.server.domain.widget.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "리뷰 위젯 응답")
public record ReviewWidgetResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "상위 리뷰 목록")
                List<ReviewItem> topReviews,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강좌 전체 평균 평점")
                Double averageRating,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강좌 전체 리뷰 개수")
                Integer totalReviewCount) {
    public static ReviewWidgetResponse of(
            List<ReviewItem> topReviews, Double averageRating, Integer totalReviewCount) {
        return new ReviewWidgetResponse(topReviews, averageRating, totalReviewCount);
    }

    @Schema(description = "리뷰 항목")
    public record ReviewItem(
            @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "리뷰 ID")
                    Long reviewId,
            @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "리뷰 내용")
                    String content,
            @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "평점") Double rating,
            @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "학생 이름")
                    String studentName,
            @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의 이름")
                    String lectureName,
            @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "학생 리뷰 비율")
                    Double studentReviewRatio // 해당 학생의 전체 수강후기 작성 비율
            ) {}
}
