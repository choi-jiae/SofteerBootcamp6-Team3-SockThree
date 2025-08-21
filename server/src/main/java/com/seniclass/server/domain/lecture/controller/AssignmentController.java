package com.seniclass.server.domain.lecture.controller;

import com.seniclass.server.domain.auth.domain.RequireAuth;
import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.lecture.dto.request.AssignmentCreateRequest;
import com.seniclass.server.domain.lecture.dto.request.AssignmentUpdateRequest;
import com.seniclass.server.domain.lecture.dto.response.AssignmentResponse;
import com.seniclass.server.domain.lecture.dto.response.AssignmentSimpleResponse;
import com.seniclass.server.domain.lecture.service.AssignmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Encoding;
import io.swagger.v3.oas.annotations.parameters.RequestBody;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Tag(name = "Assignment", description = "과제 관리 API")
@RestController
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentService assignmentService;

    @Operation(
            summary = "과제 생성 (강사)",
            description = "강사가 새로운 과제를 생성합니다. TEACHER 권한 필요.",
            requestBody =
                    @RequestBody(
                            content =
                                    @Content(
                                            mediaType = MediaType.MULTIPART_FORM_DATA_VALUE,
                                            encoding = {
                                                @Encoding(
                                                        name = "request",
                                                        contentType =
                                                                MediaType.APPLICATION_JSON_VALUE),
                                                @Encoding(
                                                        name = "file",
                                                        contentType = "application/octet-stream")
                                            })))
    @PostMapping(value = "/assignments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @RequireAuth(roles = {UserRole.TEACHER})
    public AssignmentSimpleResponse createAssignment(
            @Parameter(hidden = true) @RequestAttribute("userId") Long userId,
            @Parameter(description = "과제 생성에 필요한 정보") @Valid @RequestPart
                    AssignmentCreateRequest request,
            @Parameter(description = "과제 생성에 필요한 파일") @RequestPart MultipartFile file) {
        return assignmentService.createAssignment(userId, request, file);
    }

    @Operation(summary = "과제 단일 조회 (강사, 수강생)", description = "과제 ID로 특정 과제의 상세 정보를 조회합니다.")
    @GetMapping("/assignments/{assignmentId}")
    @RequireAuth(roles = {UserRole.TEACHER, UserRole.STUDENT})
    public AssignmentResponse getAssignment(
            @Parameter(description = "조회할 과제 ID") @PathVariable Long assignmentId) {
        return assignmentService.getAssignment(assignmentId);
    }

    @Operation(
            summary = "과제 수정 (강사)",
            description = "강사가 과제 정보를 수정합니다. TEACHER 권한 필요.",
            requestBody =
                    @RequestBody(
                            content =
                                    @Content(
                                            mediaType = MediaType.MULTIPART_FORM_DATA_VALUE,
                                            encoding = {
                                                @Encoding(
                                                        name = "request",
                                                        contentType =
                                                                MediaType.APPLICATION_JSON_VALUE),
                                                @Encoding(
                                                        name = "file",
                                                        contentType = "application/octet-stream")
                                            })))
    @PutMapping(
            value = "/assignments/{assignmentId}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @RequireAuth(roles = {UserRole.TEACHER})
    public AssignmentSimpleResponse updateAssignment(
            @Parameter(hidden = true) @RequestAttribute("userId") Long userId,
            @Parameter(description = "수정할 과제 ID") @PathVariable Long assignmentId,
            @Parameter(description = "과제 수정에 필요한 정보") @Valid @RequestPart
                    AssignmentUpdateRequest request,
            @Parameter(description = "과제 수정에 필요한 파일") @RequestPart(required = false)
                    MultipartFile file) {
        return assignmentService.updateAssignment(userId, assignmentId, request, file);
    }

    @Operation(summary = "과제 삭제 (강사)", description = "강사가 본인의 과제를 삭제합니다. TEACHER 권한 필요.")
    @DeleteMapping("/assignments/{assignmentId}")
    @RequireAuth(roles = {UserRole.TEACHER})
    public ResponseEntity<Void> deleteAssignment(
            @Parameter(hidden = true) @RequestAttribute("userId") Long userId,
            @Parameter(description = "삭제할 과제 ID") @PathVariable Long assignmentId) {
        assignmentService.deleteAssignment(userId, assignmentId);
        return ResponseEntity.noContent().build();
    }

    @Operation(
            summary = "강의별 과제 목록 조회 (강사, 수강생)",
            description = "특정 강의에 속한 모든 과제 목록을 최신순으로 조회합니다. STUDENT, TEACHER 권한 필요.")
    @GetMapping("/lectures/{lectureId}/assignments")
    @RequireAuth(roles = {UserRole.TEACHER, UserRole.STUDENT})
    public List<AssignmentResponse> getAssignmentsByLectureId(
            @Parameter(description = "강의 ID") @PathVariable Long lectureId) {
        return assignmentService.getAssignmentsByLectureId(lectureId);
    }
}
