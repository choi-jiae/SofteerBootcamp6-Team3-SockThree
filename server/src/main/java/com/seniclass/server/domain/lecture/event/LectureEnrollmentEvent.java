package com.seniclass.server.domain.lecture.event;

/** 수강신청 이벤트 */
public record LectureEnrollmentEvent(Long lectureId, Long studentId) {
    public static LectureEnrollmentEvent of(Long lectureId, Long studentId) {
        return new LectureEnrollmentEvent(lectureId, studentId);
    }
}
