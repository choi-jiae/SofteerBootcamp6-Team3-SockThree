package com.seniclass.server.domain.lecture.repository;

import com.seniclass.server.domain.lecture.domain.Lecture;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LectureRepository extends JpaRepository<Lecture, Long> {
    Optional<Lecture> findTopByNameOrderByCohortDesc(String name);

    // * 강사 ID로 강의 개수 조회 */
    Integer countByTeacherId(Long teacherId);

    //* 동일한 subCategoryId 를 갖는 강의들의 평균 수강료 */
    Double averageFeeBySubCategoryId(Long subCategoryId);

    //* 동일한 subCategoryId 를 갖는 강의들의 평균 최대 수강생 수 */
    Double averageMaxStudentBySubCategoryId(Long subCategoryId);

    //* 하위 카테고리 ID로 강의 개수 조회 */
    Long countBySubCategoryId(Long subCategoryId);

}
