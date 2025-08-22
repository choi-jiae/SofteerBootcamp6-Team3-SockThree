package com.seniclass.server.domain.lecture.scheduler;

import com.seniclass.server.domain.lecture.service.LectureStatsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.cache.CacheManager;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** 강의 통계 관련 스케줄러 - 정기적인 배치 작업으로 데이터 정합성 보장 - application.yml 설정으로 활성화/비활성화 가능 */
@Component
@RequiredArgsConstructor
@Slf4j
@ConditionalOnProperty(
        name = "scheduler.lecture-stats.enabled",
        havingValue = "true",
        matchIfMissing = true)
public class LectureStatsScheduler {

    private final LectureStatsService lectureStatsService;
    private final CacheManager cacheManager;

    /** 전체 강의 통계 재계산 (매일 새벽 2시) - 하루 동안 누적된 변경사항을 반영한 전체 재계산 - 데이터 정합성 보장 */
    @Scheduled(cron = "0 0 2 * * ?")
    public void refreshAllLectureStats() {
        log.info("=== 전체 강의 통계 배치 작업 시작 ===");

        try {
            long startTime = System.currentTimeMillis();

            lectureStatsService.refreshAllLectureStats();

            // 검색 캐시 초기화
            clearSearchCaches();

            long duration = System.currentTimeMillis() - startTime;
            log.info("=== 전체 강의 통계 배치 작업 완료: {}ms ===", duration);
        } catch (Exception e) {
            log.error("전체 강의 통계 배치 작업 실패", e);
        }
    }

    /** 만료된 캐시 정리 (매 시간) - Redis 메모리 효율성을 위한 정리 작업 - 대부분 TTL로 자동 처리되지만 추가적인 정리 */
    @Scheduled(cron = "0 0 * * * ?")
    public void clearSearchCaches() {
        log.info("검색 캐시 정리 작업 시작");

        try {
            // 통합된 검색 결과 캐시만 정리
            clearCacheByName("searchResults");

            log.info("검색 캐시 정리 작업 완료");
        } catch (Exception e) {
            log.error("검색 캐시 정리 작업 실패", e);
        }
    }

    private void clearCacheByName(String cacheName) {
        if (cacheManager.getCache(cacheName) != null) {
            cacheManager.getCache(cacheName).clear();
            log.debug("캐시 정리 완료: {}", cacheName);
        }
    }
}
