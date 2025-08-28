package com.seniclass.server.domain.studentstatus.controller;

import com.seniclass.server.domain.auth.domain.RequireAuth;
import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.studentstatus.dto.response.StudentDetailResponse;
import com.seniclass.server.domain.studentstatus.dto.response.StudentSummaryResponse;
import com.seniclass.server.domain.studentstatus.service.StudentStatusService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Student Management", description = "강사용 수강생 관리 API")
@RestController
@RequestMapping("/student-management/lectures/{lectureId}/students")
@RequiredArgsConstructor
public class StudentStatusController {

    private final StudentStatusService studentStatusService;

    @Operation(
            summary = "수강생 목록 조회",
            description = "특정 강의의 모든 수강생 목록을 조회합니다. 각 수강생의 이름, 동영상 진도율, 과제 진행률을 포함합니다.")
    @GetMapping
    @RequireAuth(roles = {UserRole.TEACHER})
    public List<StudentSummaryResponse> getLectureStudents(
            @Parameter(description = "강의 ID", example = "1") @PathVariable Long lectureId) {
        return studentStatusService.getLectureStudents(lectureId);
    }

    @Operation(
            summary = "수강생 상세 정보 조회",
            description = "특정 강의의 특정 수강생에 대한 상세 정보를 조회합니다. 프로필 정보, 진도율 상세, 과제 현황을 포함합니다.")
    @GetMapping("/{studentId}")
    @RequireAuth(roles = {UserRole.TEACHER})
    public StudentDetailResponse getStudentDetail(
            @Parameter(description = "강의 ID", example = "1") @PathVariable Long lectureId,
            @Parameter(description = "수강생 ID", example = "2") @PathVariable Long studentId) {
        return studentStatusService.getStudentDetail(lectureId, studentId);
    }
}
