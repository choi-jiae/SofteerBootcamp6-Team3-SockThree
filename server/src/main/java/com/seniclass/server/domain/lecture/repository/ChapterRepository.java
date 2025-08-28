package com.seniclass.server.domain.lecture.repository;

import com.seniclass.server.domain.lecture.domain.Chapter;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ChapterRepository extends JpaRepository<Chapter, Long> {

    List<Chapter> findAllByLectureIdOrderByCreatedDtAsc(Long lectureId);
}
