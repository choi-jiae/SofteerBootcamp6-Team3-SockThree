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
    public void updateRatingStats(Long lectureId) {
        try {
            log.info("강의 평점 통계 업데이트: lectureId={}", lectureId);

            // 해당 강의의 리뷰만 집계해서 업데이트 (최적화됨)
            lectureStatsRepository.updateReviewStats(lectureId);

            log.info("강의 평점 통계 업데이트 완료: {}", lectureId);
        } catch (Exception e) {
            log.error("강의 평점 통계 업데이트 실패: lectureId={}", lectureId, e);
        }
    }

    /** 북마크 추가/제거 시 증분 업데이트 */
    @Async("statsExecutor")
    @Transactional
    @CacheEvict(value = "searchResults", allEntries = true, condition = "#lectureId != null")
    public void incrementBookmarkCount(Long lectureId, int increment) {
        try {
            log.info("강의 북마크 수 증분 업데이트: lectureId={}, increment={}", lectureId, increment);

            lectureStatsRepository.incrementBookmarkCount(lectureId, increment);

            log.info("강의 북마크 수 업데이트 완료: {}", lectureId);
        } catch (Exception e) {
            log.error("강의 북마크 수 업데이트 실패: lectureId={}", lectureId, e);
        }
    }

    /** 수강신청/취소 시 증분 업데이트 */
    @Async("statsExecutor")
    @Transactional
    @CacheEvict(value = "searchResults", allEntries = true, condition = "#lectureId != null")
    public void incrementEnrollmentCount(Long lectureId, int increment) {
        try {
            log.info("강의 수강생 수 증분 업데이트: lectureId={}, increment={}", lectureId, increment);

            lectureStatsRepository.incrementEnrollmentCount(lectureId, increment);

            log.info("강의 수강생 수 업데이트 완료: {}", lectureId);
        } catch (Exception e) {
            log.error("강의 수강생 수 업데이트 실패: lectureId={}", lectureId, e);
        }
    }
}
