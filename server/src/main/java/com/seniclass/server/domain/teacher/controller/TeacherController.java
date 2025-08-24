package com.seniclass.server.domain.teacher.controller;

import com.seniclass.server.domain.auth.domain.RequireAuth;
import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.teacher.dto.response.TeacherInfoResponse;
import com.seniclass.server.domain.teacher.service.TeacherService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Teacher", description = "강사 관리 API")
@RestController
@RequestMapping("/teachers")
@RequiredArgsConstructor
public class TeacherController {

    private final TeacherService teacherService;

    // === 강사 본인 관리 API ===

    @Operation(summary = "내 정보 조회 (강사)", description = "현재 로그인한 강사의 정보와 경력을 조회합니다.")
    @GetMapping("/my-info")
    @RequireAuth(roles = {UserRole.TEACHER})
    public TeacherInfoResponse getMyInfo() {
        return teacherService.getCurrentTeacherInfo();
    }
}
