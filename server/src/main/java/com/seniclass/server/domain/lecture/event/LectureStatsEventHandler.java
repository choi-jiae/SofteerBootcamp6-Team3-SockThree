package com.seniclass.server.domain.lecture.event;

import com.seniclass.server.domain.lecture.service.LectureStatsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

/** 강의 통계 이벤트 핸들러 - 강의 관련 액션 발생시 자동으로 통계 업데이트 - 비동기 처리로 성능 최적화 */
@Component
@RequiredArgsConstructor
@Slf4j
public class LectureStatsEventHandler {

    private final LectureStatsService lectureStatsService;

    /** 강의 통계 업데이트 이벤트 처리 - 이벤트 타입에 따라 적절한 통계 업데이트 메서드 호출 */
    @EventListener
    @Async("statsExecutor")
    public void handleLectureStatsUpdate(LectureStatsUpdateEvent event) {
        log.info(
                "강의 통계 업데이트 이벤트 처리: lectureId={}, eventType={}",
                event.lectureId(),
                event.eventType());

        try {
            switch (event.eventType()) {
                case "REVIEW" -> lectureStatsService.updateRatingStats(event.lectureId());
                case "BOOKMARK_ADD" ->
                        lectureStatsService.incrementBookmarkCount(event.lectureId(), 1);
                case "BOOKMARK_REMOVE" ->
                        lectureStatsService.incrementBookmarkCount(event.lectureId(), -1);
                case "ENROLLMENT_ADD" ->
                        lectureStatsService.incrementEnrollmentCount(event.lectureId(), 1);
                case "ENROLLMENT_REMOVE" ->
                        lectureStatsService.incrementEnrollmentCount(event.lectureId(), -1);
                default -> {
                    log.warn("Unknown event type: {}", event.eventType());
                    // fallback to full stats update
                    lectureStatsService.updateLectureStats(event.lectureId());
                }
            }
        } catch (Exception e) {
            log.error(
                    "Failed to update stats for lecture: {} (eventType: {})",
                    event.lectureId(),
                    event.eventType(),
                    e);
        }
    }
}
