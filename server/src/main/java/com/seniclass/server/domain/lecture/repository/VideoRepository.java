package com.seniclass.server.domain.lecture.repository;

import com.seniclass.server.domain.lecture.domain.Video;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface VideoRepository extends JpaRepository<Video, Long> {

    /** 특정 강의의 학생에게 공개된 비디오 개수 조회 */
    Long countByChapterLectureIdAndPublicationDateTimeLessThanEqual(
            Long lectureId, java.time.LocalDateTime now);

    /** 강의에 속한 학생에게 공개된 동영상의 총 재생 시간을 조회합니다. */
    @Query(
            """
    SELECT COALESCE(SUM(v.duration), 0)
    FROM Video v
    JOIN v.chapter c
    WHERE c.lecture.id = :lectureId
    AND v.publicationDateTime <= :now
""")
    Long getTotalPublishedDurationByLectureId(
            @Param("lectureId") Long lectureId, @Param("now") java.time.LocalDateTime now);

    /** 특정 강의의 학생별 총 재생 시간 조회 */
    @Query(
            """
  SELECT COALESCE(SUM(vp.playedTime), 0)
  FROM Video v
  JOIN v.chapter c
  LEFT JOIN VideoProgress vp
         ON vp.video = v
        AND vp.student.id = :studentId
  WHERE c.lecture.id = :lectureId
""")
    Long sumWatchedSecondsByLectureAndStudent(
            @Param("lectureId") Long lectureId, @Param("studentId") Long studentId);

    /** 특정 강의의 단원에 동영상 존재 확인 */
    Optional<Video> findByChapterIdAndChapterLectureIdAndId(
            Long chapterId, Long lectureId, Long videoId);

    /** 특정 강의에 동영상이 존재하는지 확인 */
    Boolean existsByChapterLectureId(Long lectureId);

    /** 특정 강의의 사용자가 다음에 시청할 동영상 리스트 조회 (80% 시청률 기준) */
    @Query(
            """
           SELECT v
           FROM Video v
             JOIN v.chapter c
             LEFT JOIN VideoProgress vp
               ON vp.video = v AND vp.student.id = :userId
    WHERE c.lecture.id = :lectureId
    AND v.publicationDateTime <= :now
    AND (
                    vp.id IS NULL
                            OR v.duration IS NULL
                            OR vp.playedTime < (v.duration * 8 / 10)
            )
    ORDER BY v.createdDt ASC
    """)
    List<Video> findNextVideo(
            @Param("lectureId") Long lectureId,
            @Param("userId") Long userId,
            @Param("now") LocalDateTime now,
            Pageable pageable);

    @Query(
            """
           SELECT v
           FROM Video v
             JOIN v.chapter c
             JOIN c.lecture l
           WHERE l.id = :lectureId
             AND l.teacher.id = :teacherId
             AND v.publicationDateTime <= :now
           ORDER BY v.publicationDateTime DESC, v.createdDt DESC, v.id DESC
           """)
    List<Video> findLatestUploadedForLectureByTeacher(
            @Param("teacherId") Long teacherId,
            @Param("lectureId") Long lectureId,
            @Param("now") LocalDateTime now,
            Pageable pageable);

    @Query(
            """
           SELECT v
           FROM Video v
           JOIN FETCH v.chapter c
           WHERE c.lecture.id = :lectureId
           ORDER BY c.createdDt, v.createdDt ASC
           """)
    List<Video> findAllWithChapterByLectureId(@Param("lectureId") Long lectureId);

    Integer countByChapterId(Long lectureId);

    List<Video> findTop2ByChapterLectureIdOrderByCreatedDtDesc(Long lectureId);
}
