package com.seniclass.server.domain.lecture.event;

/** 북마크 추가 이벤트 */
public record BookmarkAddedEvent(Long lectureId, Long studentId) {
    public static BookmarkAddedEvent of(Long lectureId, Long studentId) {
        return new BookmarkAddedEvent(lectureId, studentId);
    }
}
