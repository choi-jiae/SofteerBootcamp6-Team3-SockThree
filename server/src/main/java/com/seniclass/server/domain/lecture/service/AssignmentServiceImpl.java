package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.auth.service.AuthContext;
import com.seniclass.server.domain.aws.service.S3Service;
import com.seniclass.server.domain.lecture.domain.Assignment;
import com.seniclass.server.domain.lecture.domain.Lecture;
import com.seniclass.server.domain.lecture.dto.request.AssignmentCreateRequest;
import com.seniclass.server.domain.lecture.dto.request.AssignmentUpdateRequest;
import com.seniclass.server.domain.lecture.dto.response.AssignmentResponse;
import com.seniclass.server.domain.lecture.dto.response.AssignmentSimpleResponse;
import com.seniclass.server.domain.lecture.exception.errorcode.LectureErrorCode;
import com.seniclass.server.domain.lecture.repository.AssignmentRepository;
import com.seniclass.server.domain.lecture.repository.LectureRepository;
import com.seniclass.server.domain.student.exception.errorcode.LectureEnrollmentErrorCode;
import com.seniclass.server.domain.student.repository.LectureEnrollmentRepository;
import com.seniclass.server.domain.user.exception.errorcode.UserErrorCode;
import com.seniclass.server.global.exception.CommonException;
import com.seniclass.server.global.service.FileStorageService;
import java.util.List;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@Transactional
@RequiredArgsConstructor
public class AssignmentServiceImpl implements AssignmentService {

    private static final String ASSIGNMENT_FILE_SUBDIRECTORY = "lectures/%s/submissions";

    private final AssignmentRepository assignmentRepository;
    private final LectureRepository lectureRepository;
    private final FileStorageService fileStorageService;
    private final S3Service s3Service;
    private final LectureEnrollmentRepository lectureEnrollmentRepository;

    @Override
    public AssignmentSimpleResponse createAssignment(
            Long userId, AssignmentCreateRequest request, MultipartFile file) {
        Lecture lecture =
                lectureRepository
                        .findById(request.lectureId())
                        .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));

        validateTeacherOwnership(userId, lecture);

        String fileKey =
                fileStorageService.storeFile(
                        file, String.format(ASSIGNMENT_FILE_SUBDIRECTORY, lecture.getId()));

        Assignment assignment =
                Assignment.createAssignment(
                        request.title(),
                        request.content(),
                        fileKey,
                        request.dueDateTime(),
                        lecture);

        Assignment savedAssignment = assignmentRepository.save(assignment);

        return AssignmentSimpleResponse.from(savedAssignment);
    }

    @Override
    @Transactional(readOnly = true)
    public AssignmentResponse getAssignment(Long assignmentId) {
        Assignment assignment = getAssignmentEntity(assignmentId);

        String downloadPresignedUrl = s3Service.generatePresignedUrl(assignment.getFileKey());
        return AssignmentResponse.from(assignment, downloadPresignedUrl);
    }

    @Override
    public AssignmentSimpleResponse updateAssignment(
            Long userId, Long assignmentId, AssignmentUpdateRequest request, MultipartFile file) {
        // 1. 과제 엔티티 조회
        Assignment assignment = getAssignmentEntity(assignmentId);

        // 2. 요청자 권한 검증
        validateTeacherOwnership(userId, assignment.getLecture());

        // 3. 파일 포함한 업데이트인지 확인
        String fileKey = null;
        if (file != null && !file.isEmpty()) {
            fileStorageService.deleteFile(assignment.getFileKey());
            fileKey =
                    fileStorageService.storeFile(
                            file,
                            String.format(
                                    ASSIGNMENT_FILE_SUBDIRECTORY, assignment.getLecture().getId()));
        }

        assignment.updateAssignment(
                request.title(),
                request.content(),
                request.fileLink(),
                request.dueDateTime(),
                fileKey);

        return AssignmentSimpleResponse.from(assignment);
    }

    @Override
    public void deleteAssignment(Long userId, Long assignmentId) {
        Assignment assignment = getAssignmentEntity(assignmentId);
        validateTeacherOwnership(userId, assignment.getLecture());

        assignmentRepository.deleteById(assignmentId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AssignmentResponse> getAssignmentsByLectureId(Long lectureId) {

        Lecture lecture =
                lectureRepository
                        .findById(lectureId)
                        .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));

        Long userId = AuthContext.getCurrentUserId();
        UserRole userRole = AuthContext.getCurrentUserRole();

        // 권한 검증
        if (userRole == UserRole.TEACHER) {
            if (!lecture.getTeacher().getId().equals(userId)) {
                throw new CommonException(UserErrorCode.USER_NOT_AUTHORIZED);
            }
        } else {
            lectureEnrollmentRepository
                    .findByStudentIdAndLectureId(userId, lectureId)
                    .orElseThrow(
                            () ->
                                    new CommonException(
                                            LectureEnrollmentErrorCode
                                                    .LECTURE_ENROLLMENT_NOT_FOUND));
        }

        return assignmentRepository.findAllByLectureIdOrderByCreatedDtDesc(lectureId).stream()
                .map(
                        assignment -> {
                            String downloadPresignedUrl =
                                    s3Service.generatePresignedUrl(assignment.getFileKey());
                            return AssignmentResponse.from(assignment, downloadPresignedUrl);
                        })
                .toList();
    }

    private Assignment getAssignmentEntity(Long assignmentId) {
        return assignmentRepository
                .findById(assignmentId)
                .orElseThrow(() -> new CommonException(LectureErrorCode.ASSIGNMENT_NOT_FOUND));
    }

    private void validateTeacherOwnership(Long userId, Lecture lecture) {
        if (!Objects.equals(lecture.getTeacher().getId(), userId)) {
            throw new CommonException(UserErrorCode.USER_NOT_AUTHORIZED);
        }
    }
}
