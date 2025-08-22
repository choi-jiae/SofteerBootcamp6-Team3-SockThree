package com.seniclass.server.domain.lecture.service;

/** 강의 통계 관리 서비스 - 이벤트 기반 자동 통계 업데이트 - 스케줄링 배치 작업 - 캐시 무효화 처리 */
public interface LectureStatsService {

    /** 개별 강의 통계 업데이트 (비동기) - 이벤트 리스너에서 호출 - 수강신청, 리뷰 작성 등의 액션에 따른 자동 업데이트 */
    void updateLectureStats(Long lectureId);

    /** 모든 강의 통계 재계산 (배치) - 스케줄러에서 호출 (예: 매일 새벽) - 데이터 정합성 보장을 위한 전체 재계산 */
    void refreshAllLectureStats();

    /** 특정 강의의 평점 정보 업데이트 - 리뷰 작성/수정/삭제 이벤트에서 호출 */
    void updateRatingStats(Long lectureId);

    /** 북마크 수 증분 업데이트 - 북마크 추가/제거 시 성능 최적화된 업데이트 */
    void incrementBookmarkCount(Long lectureId, int increment);

    /** 수강생 수 증분 업데이트 - 수강신청/취소 시 성능 최적화된 업데이트 */
    void incrementEnrollmentCount(Long lectureId, int increment);
}
