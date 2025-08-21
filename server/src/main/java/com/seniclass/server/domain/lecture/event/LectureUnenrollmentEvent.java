package com.seniclass.server.domain.lecture.event;

/** 수강취소 이벤트 */
public record LectureUnenrollmentEvent(Long lectureId, Long studentId) {
    public static LectureUnenrollmentEvent of(Long lectureId, Long studentId) {
        return new LectureUnenrollmentEvent(lectureId, studentId);
    }
}
