package com.seniclass.server.domain.lecture.event;

/** 북마크 제거 이벤트 */
public record BookmarkRemovedEvent(Long lectureId, Long studentId) {
    public static BookmarkRemovedEvent of(Long lectureId, Long studentId) {
        return new BookmarkRemovedEvent(lectureId, studentId);
    }
}
