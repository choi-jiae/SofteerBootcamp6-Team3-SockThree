package com.seniclass.server.domain.student.service;

import com.seniclass.server.domain.auth.service.AuthContext;
import com.seniclass.server.domain.aws.service.S3Service;
import com.seniclass.server.domain.student.domain.Student;
import com.seniclass.server.domain.student.dto.request.StudentUpdateRequest;
import com.seniclass.server.domain.student.dto.response.StudentInfoResponse;
import com.seniclass.server.domain.student.exception.errorcode.StudentErrorCode;
import com.seniclass.server.domain.student.repository.StudentRepository;
import com.seniclass.server.global.exception.CommonException;
import com.seniclass.server.global.service.FileStorageService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class StudentServiceImpl implements StudentService {

    private static final String STUDENTS_PROFILE_IMAGE_SUBDIRECTORY = "/students/profile-images";

    private final StudentRepository studentRepository;
    private final S3Service s3Service;
    private final FileStorageService fileStorageService;

    @Override
    public StudentInfoResponse getStudent(Long id) {
        Student student =
                studentRepository
                        .findById(id)
                        .orElseThrow(() -> new CommonException(StudentErrorCode.STUDENT_NOT_FOUND));
        return toResponse(student);
    }

    @Override
    public List<StudentInfoResponse> getStudentList() {
        return studentRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Override
    public StudentInfoResponse getCurrentStudentInfo() {
        Long currentUserId = AuthContext.getCurrentUserId();

        Student student =
                studentRepository
                        .findById(currentUserId)
                        .orElseThrow(() -> new CommonException(StudentErrorCode.STUDENT_NOT_FOUND));

        return toResponse(student);
    }

    @Override
    @Transactional
    public StudentInfoResponse updateCurrentStudentInfo(
            StudentUpdateRequest request, MultipartFile file) {
        Long currentUserId = AuthContext.getCurrentUserId();

        Student student =
                studentRepository
                        .findById(currentUserId)
                        .orElseThrow(() -> new CommonException(StudentErrorCode.STUDENT_NOT_FOUND));

        String imageKey = null;
        if (file != null && !file.isEmpty()) {
            fileStorageService.deleteFile(student.getImageKey());
            imageKey = fileStorageService.storeFile(file, STUDENTS_PROFILE_IMAGE_SUBDIRECTORY);
        }

        student.updateInfo(request, imageKey);

        Student saved = studentRepository.save(student);
        log.info("Current student info updated: {}", saved.getEmail());
        return toResponse(saved);
    }

    @Override
    public Page<StudentInfoResponse> getAllStudents(Pageable pageable) {
        Page<Student> students = studentRepository.findAll(pageable);
        return students.map(this::toResponse);
    }

    @Override
    public StudentInfoResponse getStudentByEmail(String email) {
        Student student =
                studentRepository
                        .findByEmail(email)
                        .orElseThrow(() -> new CommonException(StudentErrorCode.STUDENT_NOT_FOUND));

        return toResponse(student);
    }

    @Override
    public Page<StudentInfoResponse> searchStudentsByName(String name, Pageable pageable) {
        Page<Student> students = studentRepository.findByNameContainingIgnoreCase(name, pageable);
        return students.map(this::toResponse);
    }

    @Override
    public boolean existsById(Long studentId) {
        return studentRepository.existsById(studentId);
    }

    @Override
    public long getTotalStudentCount() {
        return studentRepository.count();
    }

    private StudentInfoResponse toResponse(Student student) {
        return new StudentInfoResponse(
                student.getId(),
                student.getName(),
                student.getEmail(),
                student.getAge(),
                student.getGender(),
                s3Service.generatePresignedUrl(student.getImageKey()));
    }
}
