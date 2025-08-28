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

    /** 특정 강의의 통계 업데이트 */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        UPDATE lecture_stats ls
        JOIN lecture l ON ls.lecture_id = l.id
        LEFT JOIN (
            SELECT lecture_id, COUNT(*) as review_count, AVG(rating) as avg_rating
            FROM review
            WHERE lecture_id = :lectureId
            GROUP BY lecture_id
        ) r ON l.id = r.lecture_id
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
        SET
            ls.review_count = COALESCE(r.review_count, 0),
            ls.average_rating = COALESCE(r.avg_rating, 0.0),
            ls.bookmark_count = COALESCE(b.bookmark_count, 0),
            ls.enrollment_count = COALESCE(e.enrollment_count, 0),
            ls.updated_dt = NOW(6)
        WHERE ls.lecture_id = :lectureId
        """,
            nativeQuery = true)
    void updateStats(@Param("lectureId") Long lectureId);

    /** 모든 강의의 통계 재계산 (배치용) */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        UPDATE lecture_stats ls
        JOIN lecture l ON ls.lecture_id = l.id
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
        SET
            ls.review_count = COALESCE(r.review_count, 0),
            ls.average_rating = COALESCE(r.avg_rating, 0.0),
            ls.bookmark_count = COALESCE(b.bookmark_count, 0),
            ls.enrollment_count = COALESCE(e.enrollment_count, 0),
            ls.updated_dt = NOW(6)
        """,
            nativeQuery = true)
    void refreshAllStats();

    /** 특정 강의들의 통계 재계산 */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        UPDATE lecture_stats ls
        JOIN lecture l ON ls.lecture_id = l.id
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
        SET
            ls.review_count = COALESCE(r.review_count, 0),
            ls.average_rating = COALESCE(r.avg_rating, 0.0),
            ls.bookmark_count = COALESCE(b.bookmark_count, 0),
            ls.enrollment_count = COALESCE(e.enrollment_count, 0),
            ls.updated_dt = NOW(6)
        WHERE ls.lecture_id IN :lectureIds
        """,
            nativeQuery = true)
    void refreshStatsForLectures(@Param("lectureIds") List<Long> lectureIds);

    /** 북마크 수 증분 업데이트 (+1 또는 -1) */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        UPDATE lecture_stats
        SET bookmark_count = bookmark_count + :increment,
            updated_dt = NOW(6)
        WHERE lecture_id = :lectureId
        """,
            nativeQuery = true)
    void incrementBookmarkCount(
            @Param("lectureId") Long lectureId, @Param("increment") int increment);

    /** 수강생 수 증분 업데이트 (+1 또는 -1) */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        UPDATE lecture_stats
        SET enrollment_count = enrollment_count + :increment,
            updated_dt = NOW(6)
        WHERE lecture_id = :lectureId
        """,
            nativeQuery = true)
    void incrementEnrollmentCount(
            @Param("lectureId") Long lectureId, @Param("increment") int increment);

    /** 리뷰 통계 업데이트 (해당 강의의 리뷰만 집계) */
    @Modifying
    @Transactional
    @Query(
            value =
                    """
        UPDATE lecture_stats ls
        SET
            ls.review_count = (SELECT COUNT(*) FROM review WHERE lecture_id = :lectureId),
            ls.average_rating = (SELECT COALESCE(AVG(rating), 0.0) FROM review WHERE lecture_id = :lectureId),
            ls.updated_dt = NOW(6)
        WHERE ls.lecture_id = :lectureId
        """,
            nativeQuery = true)
    void updateReviewStats(@Param("lectureId") Long lectureId);
}
