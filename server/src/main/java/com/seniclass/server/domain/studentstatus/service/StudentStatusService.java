package com.seniclass.server.domain.studentstatus.service;

import com.seniclass.server.domain.studentstatus.dto.response.StudentDetailResponse;
import com.seniclass.server.domain.studentstatus.dto.response.StudentSummaryResponse;
import java.util.List;

public interface StudentStatusService {

    /** 특정 강의의 수강생 목록 조회 */
    List<StudentSummaryResponse> getLectureStudents(Long lectureId);

    /** 특정 강의의 특정 수강생 상세 조회 */
    StudentDetailResponse getStudentDetail(Long lectureId, Long studentId);
}
