package com.seniclass.server.domain.lecture.repository;

import com.seniclass.server.domain.lecture.domain.LectureStats;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface LectureStatsRepository extends JpaRepository<LectureStats, Long> {

    /** 강의 ID로 통계 조회 */
    Optional<LectureStats> findByLectureId(Long lectureId);

    /** 여러 강의의 통계를 한 번에 조회 */
    @Query("SELECT ls FROM LectureStats ls WHERE ls.lectureId IN :lectureIds")
    List<LectureStats> findByLectureIdIn(@Param("lectureIds") List<Long> lectureIds);

    /** 특정 강의의 통계 업데이트 (UPSERT) */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        INSERT INTO lecture_stats (lecture_id, review_count, average_rating, bookmark_count, enrollment_count, created_dt, updated_dt)
        VALUES (:lectureId, :reviewCount, :averageRating, :bookmarkCount, :enrollmentCount, NOW(6), NOW(6))
        ON DUPLICATE KEY UPDATE
            review_count = VALUES(review_count),
            average_rating = VALUES(average_rating),
            bookmark_count = VALUES(bookmark_count),
            enrollment_count = VALUES(enrollment_count),
            updated_dt = NOW(6)
        """,
            nativeQuery = true)
    void upsertStats(
            @Param("lectureId") Long lectureId,
            @Param("reviewCount") Integer reviewCount,
            @Param("averageRating") Double averageRating,
            @Param("bookmarkCount") Integer bookmarkCount,
            @Param("enrollmentCount") Integer enrollmentCount);

    /** 모든 강의의 통계 재계산 (배치용) */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        INSERT INTO lecture_stats (lecture_id, review_count, average_rating, bookmark_count, enrollment_count, created_dt, updated_dt)
        SELECT
            l.id,
            COALESCE(r.review_count, 0) as review_count,
            COALESCE(r.avg_rating, 0.0) as average_rating,
            COALESCE(b.bookmark_count, 0) as bookmark_count,
            COALESCE(e.enrollment_count, 0) as enrollment_count,
            NOW(6),
            NOW(6)
        FROM lecture l
        LEFT JOIN (
            SELECT lecture_id, COUNT(*) as review_count, AVG(rating) as avg_rating
            FROM review
            GROUP BY lecture_id
        ) r ON l.id = r.lecture_id
        LEFT JOIN (
            SELECT lecture_id, COUNT(*) as bookmark_count
            FROM lecture_bookmark
            GROUP BY lecture_id
        ) b ON l.id = b.lecture_id
        LEFT JOIN (
            SELECT lecture_id, COUNT(*) as enrollment_count
            FROM lecture_enrollment
            GROUP BY lecture_id
        ) e ON l.id = e.lecture_id
        ON DUPLICATE KEY UPDATE
            review_count = VALUES(review_count),
            average_rating = VALUES(average_rating),
            bookmark_count = VALUES(bookmark_count),
            enrollment_count = VALUES(enrollment_count),
            updated_dt = NOW(6)
        """,
            nativeQuery = true)
    void refreshAllStats();

    /** 특정 강의들의 통계 재계산 */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        INSERT INTO lecture_stats (lecture_id, review_count, average_rating, bookmark_count, enrollment_count, created_dt, updated_dt)
        SELECT
            l.id,
            COALESCE(r.review_count, 0) as review_count,
            COALESCE(r.avg_rating, 0.0) as average_rating,
            COALESCE(b.bookmark_count, 0) as bookmark_count,
            COALESCE(e.enrollment_count, 0) as enrollment_count,
            NOW(6),
            NOW(6)
        FROM lecture l
        LEFT JOIN (
            SELECT lecture_id, COUNT(*) as review_count, AVG(rating) as avg_rating
            FROM review
            WHERE lecture_id IN :lectureIds
            GROUP BY lecture_id
        ) r ON l.id = r.lecture_id
        LEFT JOIN (
            SELECT lecture_id, COUNT(*) as bookmark_count
            FROM lecture_bookmark
            WHERE lecture_id IN :lectureIds
            GROUP BY lecture_id
        ) b ON l.id = b.lecture_id
        LEFT JOIN (
            SELECT lecture_id, COUNT(*) as enrollment_count
            FROM lecture_enrollment
            WHERE lecture_id IN :lectureIds
            GROUP BY lecture_id
        ) e ON l.id = e.lecture_id
        WHERE l.id IN :lectureIds
        ON DUPLICATE KEY UPDATE
            review_count = VALUES(review_count),
            average_rating = VALUES(average_rating),
            bookmark_count = VALUES(bookmark_count),
            enrollment_count = VALUES(enrollment_count),
            updated_dt = NOW(6)
        """,
            nativeQuery = true)
    void refreshStatsForLectures(@Param("lectureIds") List<Long> lectureIds);

    /** 인기도 관련 통계만 업데이트 (북마크, 수강 수) */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        INSERT INTO lecture_stats (lecture_id, bookmark_count, enrollment_count, created_dt, updated_dt)
        SELECT
            l.id,
            COALESCE(b.bookmark_count, 0) as bookmark_count,
            COALESCE(e.enrollment_count, 0) as enrollment_count,
            NOW(6),
            NOW(6)
        FROM lecture l
        LEFT JOIN (
            SELECT lecture_id, COUNT(*) as bookmark_count
            FROM lecture_bookmark
            WHERE lecture_id = :lectureId
            GROUP BY lecture_id
        ) b ON l.id = b.lecture_id
        LEFT JOIN (
            SELECT lecture_id, COUNT(*) as enrollment_count
            FROM lecture_enrollment
            WHERE lecture_id = :lectureId
            GROUP BY lecture_id
        ) e ON l.id = e.lecture_id
        WHERE l.id = :lectureId
        ON DUPLICATE KEY UPDATE
            bookmark_count = VALUES(bookmark_count),
            enrollment_count = VALUES(enrollment_count),
            updated_dt = NOW(6)
        """,
            nativeQuery = true)
    void updatePopularityMetrics(@Param("lectureId") Long lectureId);

    /** 평점 관련 통계만 업데이트 (리뷰 수, 평균 평점) */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        INSERT INTO lecture_stats (lecture_id, review_count, average_rating, created_dt, updated_dt)
        SELECT
            l.id,
            COALESCE(r.review_count, 0) as review_count,
            COALESCE(r.avg_rating, 0.0) as average_rating,
            NOW(6),
            NOW(6)
        FROM lecture l
        LEFT JOIN (
            SELECT lecture_id, COUNT(*) as review_count, AVG(rating) as avg_rating
            FROM review
            WHERE lecture_id = :lectureId
            GROUP BY lecture_id
        ) r ON l.id = r.lecture_id
        WHERE l.id = :lectureId
        ON DUPLICATE KEY UPDATE
            review_count = VALUES(review_count),
            average_rating = VALUES(average_rating),
            updated_dt = NOW(6)
        """,
            nativeQuery = true)
    void updateRatingMetrics(@Param("lectureId") Long lectureId);
}
