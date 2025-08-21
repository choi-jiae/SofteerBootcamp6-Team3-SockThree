package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.lecture.repository.LectureStatsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class LectureStatsServiceImpl implements LectureStatsService {

    private final LectureStatsRepository lectureStatsRepository;

    @Override
    @Async("statsExecutor")
    @Transactional
    @CacheEvict(value = "searchResults", allEntries = true, condition = "#lectureId != null")
    public void updateLectureStats(Long lectureId) {
        try {
            log.info("강의 통계 업데이트 시작: lectureId={}", lectureId);
            lectureStatsRepository.refreshStatsForLectures(java.util.List.of(lectureId));
            log.info("강의 통계 업데이트 완료: {} 및 관련 캐시 삭제", lectureId);
        } catch (Exception e) {
            log.error("강의 통계 업데이트 실패: lectureId={}", lectureId, e);
        }
    }

    @Override
    @Transactional
    @CacheEvict(value = "searchResults", allEntries = true)
    public void refreshAllLectureStats() {
        try {
            log.info("전체 강의 통계 재계산 시작");
            long startTime = System.currentTimeMillis();

            lectureStatsRepository.refreshAllStats();

            long duration = System.currentTimeMillis() - startTime;
            log.info("전체 강의 통계 재계산 완료: {}ms, 모든 검색 캐시 삭제", duration);
        } catch (Exception e) {
            log.error("전체 강의 통계 재계산 실패", e);
            throw e;
        }
    }

    @Override
    @Async("statsExecutor")
    @Transactional
    @CacheEvict(value = "searchResults", allEntries = true, condition = "#lectureId != null")
    public void updatePopularityScore(Long lectureId) {
        try {
            log.info("강의 인기도 점수 업데이트: lectureId={}", lectureId);

            // 인기도 관련 통계만 업데이트 (수강 수, 북마크 수 등)
            lectureStatsRepository.updatePopularityMetrics(lectureId);

            log.info("강의 인기도 점수 업데이트 완료: {}", lectureId);
        } catch (Exception e) {
            log.error("강의 인기도 점수 업데이트 실패: lectureId={}", lectureId, e);
        }
    }

    @Override
    @Async("statsExecutor")
    @Transactional
    @CacheEvict(value = "searchResults", allEntries = true, condition = "#lectureId != null")
    public void updateRatingStats(Long lectureId) {
        try {
            log.info("강의 평점 통계 업데이트: lectureId={}", lectureId);

            // 평점 관련 통계만 업데이트 (평균 평점, 리뷰 수 등)
            lectureStatsRepository.updateRatingMetrics(lectureId);

            log.info("강의 평점 통계 업데이트 완료: {}", lectureId);
        } catch (Exception e) {
            log.error("강의 평점 통계 업데이트 실패: lectureId={}", lectureId, e);
        }
    }
}
