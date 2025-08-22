package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.lecture.dto.request.AssignmentCreateRequest;
import com.seniclass.server.domain.lecture.dto.request.AssignmentUpdateRequest;
import com.seniclass.server.domain.lecture.dto.response.AssignmentResponse;
import com.seniclass.server.domain.lecture.dto.response.AssignmentSimpleResponse;
import java.util.List;
import org.springframework.web.multipart.MultipartFile;

public interface AssignmentService {
    AssignmentSimpleResponse createAssignment(
            Long userId, AssignmentCreateRequest request, MultipartFile file);

    AssignmentResponse getAssignment(Long assignmentId);

    AssignmentSimpleResponse updateAssignment(
            Long userId, Long assignmentId, AssignmentUpdateRequest request, MultipartFile file);

    void deleteAssignment(Long userId, Long assignmentId);

    List<AssignmentResponse> getAssignmentsByLectureId(Long lectureId);
}
