package com.seniclass.server.domain.lecture.event;

/** 리뷰 작성 이벤트 */
public record ReviewCreatedEvent(Long lectureId, Long reviewId, Double rating) {
    public static ReviewCreatedEvent of(Long lectureId, Long reviewId, Double rating) {
        return new ReviewCreatedEvent(lectureId, reviewId, rating);
    }
}
