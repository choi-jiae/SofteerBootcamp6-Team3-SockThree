package com.seniclass.server.domain.lecture.event;

/** 리뷰 삭제 이벤트 */
public record ReviewDeletedEvent(Long lectureId, Long reviewId) {
    public static ReviewDeletedEvent of(Long lectureId, Long reviewId) {
        return new ReviewDeletedEvent(lectureId, reviewId);
    }
}
