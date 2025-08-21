package com.seniclass.server.domain.lecture.event;

/** 리뷰 수정 이벤트 */
public record ReviewUpdatedEvent(
        Long lectureId, Long reviewId, Double oldRating, Double newRating) {
    public static ReviewUpdatedEvent of(
            Long lectureId, Long reviewId, Double oldRating, Double newRating) {
        return new ReviewUpdatedEvent(lectureId, reviewId, oldRating, newRating);
    }
}
