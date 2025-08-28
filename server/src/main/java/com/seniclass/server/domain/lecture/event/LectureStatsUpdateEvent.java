package com.seniclass.server.domain.lecture.event;

/** 강의 통계 업데이트 이벤트 - 모든 강의 관련 액션에 대한 통합 이벤트 */
public record LectureStatsUpdateEvent(Long lectureId, String eventType) {

    /** 리뷰 관련 이벤트 (작성/수정/삭제) */
    public static LectureStatsUpdateEvent review(Long lectureId) {
        return new LectureStatsUpdateEvent(lectureId, "REVIEW");
    }

    /** 북마크 추가 이벤트 */
    public static LectureStatsUpdateEvent bookmarkAdd(Long lectureId) {
        return new LectureStatsUpdateEvent(lectureId, "BOOKMARK_ADD");
    }

    /** 북마크 제거 이벤트 */
    public static LectureStatsUpdateEvent bookmarkRemove(Long lectureId) {
        return new LectureStatsUpdateEvent(lectureId, "BOOKMARK_REMOVE");
    }

    /** 수강신청 이벤트 */
    public static LectureStatsUpdateEvent enrollmentAdd(Long lectureId) {
        return new LectureStatsUpdateEvent(lectureId, "ENROLLMENT_ADD");
    }

    /** 수강취소 이벤트 */
    public static LectureStatsUpdateEvent enrollmentRemove(Long lectureId) {
        return new LectureStatsUpdateEvent(lectureId, "ENROLLMENT_REMOVE");
    }
}
