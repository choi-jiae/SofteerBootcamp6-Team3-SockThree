package com.seniclass.server.domain.lecture.repository;

import com.seniclass.server.domain.lecture.domain.Lecture;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface LectureRepository extends JpaRepository<Lecture, Long> {
    Optional<Lecture> findTopByNameOrderByCohortDesc(String name);

    // * 강사 ID로 강의 개수 조회 */
    Integer countByTeacherId(Long teacherId);

    // * 동일한 subCategoryId 를 갖는 강의들의 평균 수강료 */
    @Query("""
SELECT AVG(l.fee)
FROM Lecture l
WHERE l.subCategory.id = :subCategoryId
""")
    Double averageFeeBySubCategoryId(@Param("subCategoryId") Long subCategoryId);

    // * 동일한 subCategoryId 를 갖는 강의들의 평균 최대 수강생 수 */
    @Query("""
SELECT AVG(l.maxStudent)
FROM Lecture l
WHERE l.subCategory.id = :subCategoryId
""")
    Double averageMaxStudentBySubCategoryId(@Param("subCategoryId") Long subCategoryId);

    // * 하위 카테고리 ID로 강의 개수 조회 */
    Long countBySubCategoryId(Long subCategoryId);

    /** 비관적 락을 사용하여 강의 조회 (수강 신청 시 동시성 제어) */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM Lecture l WHERE l.id = :lectureId")
    Optional<Lecture> findByIdWithLock(@Param("lectureId") Long lectureId);

    @Query(
            """
SELECT l
FROM Lecture l
LEFT JOIN LectureEnrollment e ON e.lecture = l
WHERE l.startDate >= CURRENT_DATE
GROUP BY l.id, l.maxStudent, l.startDate
HAVING (l.maxStudent - COUNT(e)) > 0
   AND (l.maxStudent - COUNT(e)) <= function('greatest', 1, function('floor', l.maxStudent * 0.25))
ORDER BY l.startDate ASC
""")
    Page<Lecture> findAllByCurrentDateAndMaxStudent(Pageable pageable);

    @Query(
            "SELECT l FROM Lecture l LEFT JOIN Review r ON r.lecture = l LEFT JOIN LectureBookmark b ON b.lecture = l "
                    + "GROUP BY l ORDER BY (COUNT(b) + AVG(r.rating)) DESC")
    Page<Lecture> findPopularLectures(Pageable pageable);

    List<Lecture> findAllBySubCategoryMainCategoryId(Long mainCategoryId);

    List<Lecture> findAllByTeacherId(Long teacherId);

    List<Lecture> findByName(String name);

    boolean existsByIdAndTeacherId(Long lectureId, Long teacherId);
}
