package com.seniclass.server.domain.student.service;

import com.seniclass.server.domain.auth.service.AuthContext;
import com.seniclass.server.domain.aws.service.S3Service;
import com.seniclass.server.domain.lecture.domain.Lecture;
import com.seniclass.server.domain.lecture.domain.UploadTime;
import com.seniclass.server.domain.lecture.dto.response.LectureSimpleCardResponse;
import com.seniclass.server.domain.lecture.event.LectureStatsUpdateEvent;
import com.seniclass.server.domain.lecture.exception.errorcode.LectureErrorCode;
import com.seniclass.server.domain.lecture.repository.LectureRepository;
import com.seniclass.server.domain.lecture.repository.ReviewRepository;
import com.seniclass.server.domain.lecture.service.UploadTimeService;
import com.seniclass.server.domain.student.domain.LectureEnrollment;
import com.seniclass.server.domain.student.domain.Student;
import com.seniclass.server.domain.student.dto.request.LectureEnrollmentRequest;
import com.seniclass.server.domain.student.dto.response.LectureEnrollmentResponse;
import com.seniclass.server.domain.student.exception.errorcode.LectureEnrollmentErrorCode;
import com.seniclass.server.domain.student.exception.errorcode.StudentErrorCode;
import com.seniclass.server.domain.student.repository.LectureEnrollmentRepository;
import com.seniclass.server.domain.student.repository.StudentRepository;
import com.seniclass.server.global.exception.CommonException;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class LectureEnrollmentServiceImpl implements LectureEnrollmentService {

    private final LectureEnrollmentRepository lectureEnrollmentRepository;
    private final StudentRepository studentRepository;
    private final LectureRepository lectureRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final S3Service s3Service;
    private final UploadTimeService uploadTimeService;
    private final ReviewRepository reviewRepository;

    /** 현재 로그인한 학생의 수강 중인 강의 목록 조회 */
    @Override
    public Page<LectureSimpleCardResponse> getCurrentStudentEnrollments(Pageable pageable) {
        Long studentId = AuthContext.getCurrentUserId();

        Page<LectureEnrollment> enrollments =
                lectureEnrollmentRepository.findByStudentIdOrderByCreatedDtDesc(
                        studentId, pageable);

        return enrollments.map(
                enrollment -> mapToLectureSimpleCardResponse(enrollment.getLecture()));
    }

    /** 강의 수강 등록 */
    @Override
    @Transactional
    public LectureEnrollmentResponse enrollLecture(LectureEnrollmentRequest request) {
        Long studentId = AuthContext.getCurrentUserId();

        Student student =
                studentRepository
                        .findById(studentId)
                        .orElseThrow(() -> new CommonException(StudentErrorCode.STUDENT_NOT_FOUND));

        Lecture lecture =
                lectureRepository
                        .findByIdWithLock(request.lectureId())
                        .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));

        // 이미 수강 등록한 강의인지 확인
        if (lectureEnrollmentRepository.existsByStudentIdAndLectureId(
                studentId, request.lectureId())) {
            throw new CommonException(LectureEnrollmentErrorCode.LECTURE_ENROLLMENT_ALREADY_EXISTS);
        }

        // 강의 시작일 확인 (아직 오픈 전이어야 함)
        LocalDate today = LocalDate.now();
        if (!today.isBefore(lecture.getStartDate())) {
            throw new CommonException(LectureEnrollmentErrorCode.LECTURE_ALREADY_STARTED);
        }

        // 강의 수강 정원 확인 (락이 걸린 상태에서 수행)
        Integer currentEnrollmentCount =
                lectureEnrollmentRepository.countByLectureId(request.lectureId());
        if (currentEnrollmentCount >= lecture.getMaxStudent()) {
            throw new CommonException(LectureEnrollmentErrorCode.LECTURE_CAPACITY_EXCEEDED);
        }

        LectureEnrollment enrollment = LectureEnrollment.createLectureEnrollment(student, lecture);
        LectureEnrollment saved = lectureEnrollmentRepository.save(enrollment);

        // 수강신청 이벤트 발행 - 통계 업데이트를 위해
        eventPublisher.publishEvent(LectureStatsUpdateEvent.enrollmentAdd(request.lectureId()));

        log.info(
                "Lecture enrollment added: student={}, lecture={}", studentId, request.lectureId());
        return toResponse(saved);
    }

    /** 강의 수강 취소 */
    @Override
    @Transactional
    public void cancelEnrollment(Long enrollmentId) {
        Long studentId = AuthContext.getCurrentUserId();

        LectureEnrollment enrollment =
                lectureEnrollmentRepository
                        .findById(enrollmentId)
                        .orElseThrow(() -> new CommonException(StudentErrorCode.STUDENT_NOT_FOUND));

        // 현재 로그인한 학생의 수강 등록인지 확인
        if (!enrollment.getStudent().getId().equals(studentId)) {
            throw new CommonException(StudentErrorCode.ACCESS_DENIED);
        }

        Long lectureId = enrollment.getLecture().getId();
        lectureEnrollmentRepository.delete(enrollment);

        // 수강취소 이벤트 발행 - 통계 업데이트를 위해
        eventPublisher.publishEvent(LectureStatsUpdateEvent.enrollmentRemove(lectureId));

        log.info("Lecture enrollment cancelled: id={}, student={}", enrollmentId, studentId);
    }

    /** 강의 ID로 수강 취소 */
    @Override
    @Transactional
    public void cancelEnrollmentByLectureId(Long lectureId) {
        Long studentId = AuthContext.getCurrentUserId();

        LectureEnrollment enrollment =
                lectureEnrollmentRepository
                        .findByStudentIdAndLectureId(studentId, lectureId)
                        .orElseThrow(
                                () ->
                                        new CommonException(
                                                LectureEnrollmentErrorCode
                                                        .LECTURE_ENROLLMENT_NOT_FOUND));

        lectureEnrollmentRepository.delete(enrollment);

        // 수강취소 이벤트 발행 - 통계 업데이트를 위해
        eventPublisher.publishEvent(LectureStatsUpdateEvent.enrollmentRemove(lectureId));

        log.info(
                "Lecture enrollment cancelled by lecture: lecture={}, student={}",
                lectureId,
                studentId);
    }

    /** 강의 수강 여부 확인 */
    @Override
    public boolean isEnrolled(Long lectureId) {
        Long studentId = AuthContext.getCurrentUserId();

        return lectureEnrollmentRepository.existsByStudentIdAndLectureId(studentId, lectureId);
    }

    /** 현재 학생의 수강 강의 수 조회 */
    @Override
    public long getCurrentStudentEnrollmentCount() {
        Long studentId = AuthContext.getCurrentUserId();

        return lectureEnrollmentRepository.countByStudentId(studentId);
    }

    /** 특정 학생의 수강 목록 조회 (관리자용) */
    @Override
    public Page<LectureEnrollmentResponse> getStudentEnrollments(
            Long studentId, Pageable pageable) {
        Page<LectureEnrollment> enrollments =
                lectureEnrollmentRepository.findByStudentIdOrderByCreatedDtDesc(
                        studentId, pageable);

        return enrollments.map(this::toResponse);
    }

    /** 특정 강의의 수강생 목록 조회 (관리자용) */
    @Override
    public Page<LectureEnrollmentResponse> getLectureEnrollments(
            Long lectureId, Pageable pageable) {
        Page<LectureEnrollment> enrollments =
                lectureEnrollmentRepository.findByLectureIdOrderByCreatedDtDesc(
                        lectureId, pageable);

        return enrollments.map(this::toResponse);
    }

    private LectureEnrollmentResponse toResponse(LectureEnrollment enrollment) {
        return new LectureEnrollmentResponse(
                enrollment.getId(),
                enrollment.getStudent().getId(),
                enrollment.getStudent().getName(),
                enrollment.getLecture().getId(),
                enrollment.getLecture().getName(),
                enrollment.getLecture().getSubCategory().getName(),
                enrollment.getLecture().getLevel().name(),
                enrollment.getLecture().getStartDate(),
                enrollment.getLecture().getEndDate(),
                enrollment.getLecture().getFee(),
                enrollment.getCreatedDt());
    }

    private LectureSimpleCardResponse mapToLectureSimpleCardResponse(Lecture lecture) {
        String presignedImageUrl = s3Service.generatePresignedUrl(lecture.getImageKey());
        List<DayOfWeek> uploadDays =
                uploadTimeService.getAllUploadTimesEntity(lecture).stream()
                        .map(UploadTime::getDayOfWeek)
                        .collect(Collectors.toList());
        Double averageRating = reviewRepository.findAverageRatingByLectureId(lecture.getId());
        Integer reviewCount = reviewRepository.countByLectureId(lecture.getId());

        return new LectureSimpleCardResponse(
                lecture.getId(),
                presignedImageUrl,
                lecture.getTeacher().getName(),
                lecture.getName(),
                uploadDays,
                averageRating,
                reviewCount,
                lecture.getFee(),
                lecture.getStartDate(),
                lecture.getEndDate());
    }
}
