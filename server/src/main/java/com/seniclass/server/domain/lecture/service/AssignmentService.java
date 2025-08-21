package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.lecture.dto.request.AssignmentCreateRequest;
import com.seniclass.server.domain.lecture.dto.request.AssignmentUpdateRequest;
import com.seniclass.server.domain.lecture.dto.response.AssignmentResponse;
import org.springframework.web.multipart.MultipartFile;

public interface AssignmentService {
    AssignmentResponse createAssignment(
            Long userId, AssignmentCreateRequest request, MultipartFile file);

    AssignmentResponse getAssignment(Long assignmentId);

    AssignmentResponse updateAssignment(
            Long userId, Long assignmentId, AssignmentUpdateRequest request, MultipartFile file);

    void deleteAssignment(Long userId, Long assignmentId);
}
