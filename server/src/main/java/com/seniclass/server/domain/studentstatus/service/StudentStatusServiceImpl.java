package com.seniclass.server.domain.studentstatus.service;

import com.seniclass.server.domain.auth.service.AuthContext;
import com.seniclass.server.domain.lecture.domain.Lecture;
import com.seniclass.server.domain.lecture.domain.Video;
import com.seniclass.server.domain.lecture.exception.errorcode.LectureErrorCode;
import com.seniclass.server.domain.lecture.repository.AssignmentRepository;
import com.seniclass.server.domain.lecture.repository.LectureRepository;
import com.seniclass.server.domain.lecture.repository.VideoRepository;
import com.seniclass.server.domain.student.domain.AssignmentSubmission;
import com.seniclass.server.domain.student.domain.InterestingCategory;
import com.seniclass.server.domain.student.domain.LectureEnrollment;
import com.seniclass.server.domain.student.domain.Student;
import com.seniclass.server.domain.student.domain.VideoProgress;
import com.seniclass.server.domain.student.exception.errorcode.StudentErrorCode;
import com.seniclass.server.domain.student.repository.AssignmentSubmissionRepository;
import com.seniclass.server.domain.student.repository.InterestingCategoryRepository;
import com.seniclass.server.domain.student.repository.LectureEnrollmentRepository;
import com.seniclass.server.domain.student.repository.StudentRepository;
import com.seniclass.server.domain.student.repository.VideoProgressRepository;
import com.seniclass.server.domain.studentstatus.dto.response.StudentDetailResponse;
import com.seniclass.server.domain.studentstatus.dto.response.StudentSummaryResponse;
import com.seniclass.server.global.exception.CommonException;
import com.seniclass.server.global.service.FileStorageService;
import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class StudentStatusServiceImpl implements StudentStatusService {

    private final LectureRepository lectureRepository;
    private final LectureEnrollmentRepository lectureEnrollmentRepository;
    private final StudentRepository studentRepository;
    private final VideoRepository videoRepository;
    private final VideoProgressRepository videoProgressRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository assignmentSubmissionRepository;
    private final InterestingCategoryRepository interestingCategoryRepository;
    private final FileStorageService fileStorageService;

    @Override
    public List<StudentSummaryResponse> getLectureStudents(Long lectureId) {
        // 강의 존재 여부 확인
        Lecture lecture =
                lectureRepository
                        .findById(lectureId)
                        .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));

        // 현재 사용자가 해당 강의의 강사인지 확인
        Long currentUserId = AuthContext.getCurrentUserId();
        if (!lecture.getTeacher().getId().equals(currentUserId)) {
            throw new CommonException(LectureErrorCode.LECTURE_ACCESS_DENIED);
        }

        // 해당 강의의 수강생 목록 조회 (모든 수강생)
        List<LectureEnrollment> enrollments =
                lectureEnrollmentRepository.findByLectureIdOrderByCreatedDtDesc(lectureId);

        return enrollments.stream()
                .map(
                        enrollment -> {
                            Student student = enrollment.getStudent();
                            Long studentId = student.getId();

                            // 동영상 진도율 계산
                            Double videoProgressRate =
                                    calculateVideoProgressRate(lectureId, studentId);

                            // 과제 진행률 계산
                            Double assignmentProgressRate =
                                    calculateAssignmentProgressRate(lectureId, studentId);

                            return new StudentSummaryResponse(
                                    studentId,
                                    student.getName(),
                                    videoProgressRate,
                                    assignmentProgressRate);
                        })
                .collect(Collectors.toList());
    }

    @Override
    public StudentDetailResponse getStudentDetail(Long lectureId, Long studentId) {
        // 강의 존재 여부 확인
        Lecture lecture =
                lectureRepository
                        .findById(lectureId)
                        .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));

        // 현재 사용자가 해당 강의의 강사인지 확인
        Long currentUserId = AuthContext.getCurrentUserId();
        if (!lecture.getTeacher().getId().equals(currentUserId)) {
            throw new CommonException(LectureErrorCode.LECTURE_ACCESS_DENIED);
        }

        // 수강생 존재 여부 및 수강 등록 여부 확인
        Student student =
                studentRepository
                        .findById(studentId)
                        .orElseThrow(() -> new CommonException(StudentErrorCode.STUDENT_NOT_FOUND));

        boolean isEnrolled =
                lectureEnrollmentRepository.existsByStudentIdAndLectureId(studentId, lectureId);
        if (!isEnrolled) {
            throw new CommonException(StudentErrorCode.STUDENT_NOT_ENROLLED);
        }

        // 프로필 정보 구성
        StudentDetailResponse.ProfileInfo profile = buildProfileInfo(student);

        // 진도율 상세 정보 구성
        StudentDetailResponse.ProgressDetail progressDetail =
                buildProgressDetail(lectureId, studentId);

        // 과제 현황 정보 구성
        StudentDetailResponse.AssignmentStatus assignmentStatus =
                buildAssignmentStatus(lectureId, studentId);

        return new StudentDetailResponse(profile, progressDetail, assignmentStatus);
    }

    private Double calculateVideoProgressRate(Long lectureId, Long studentId) {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();

        Long totalDuration = videoRepository.getTotalPublishedDurationByLectureId(lectureId, now);
        if (totalDuration == null || totalDuration == 0L) {
            return 0.0;
        }

        Long watchedDuration =
                videoRepository.sumWatchedSecondsByLectureAndStudent(lectureId, studentId);
        if (watchedDuration == null) {
            watchedDuration = 0L;
        }

        return (double) watchedDuration / totalDuration * 100;
    }

    private Double calculateAssignmentProgressRate(Long lectureId, Long studentId) {
        // 강의의 총 과제 수 조회
        long totalCount = assignmentRepository.countByLectureId(lectureId);
        if (totalCount == 0) {
            return 0.0;
        }

        // 학생이 제출한 과제 수 조회
        long submittedCount =
                assignmentSubmissionRepository.countByStudentIdAndAssignmentLectureId(
                        studentId, lectureId);

        return (double) submittedCount / totalCount * 100;
    }

    private StudentDetailResponse.ProfileInfo buildProfileInfo(Student student) {
        // 관심사 목록 조회
        List<InterestingCategory> interests =
                interestingCategoryRepository.findByStudentIdOrderByCreatedDtDesc(student.getId());

        List<String> interestNames =
                interests.stream()
                        .map(ic -> ic.getSubCategory().getName())
                        .collect(Collectors.toList());

        // S3 파일 URL 생성
        String profileImageUrl = null;
        if (student.getImageKey() != null && !student.getImageKey().isEmpty()) {
            try {
                profileImageUrl = fileStorageService.getFileUrl(student.getImageKey());
            } catch (Exception e) {
                log.warn(
                        "Failed to get file URL for student profile image: {}",
                        student.getImageKey(),
                        e);
                // TODO: local 기본 이미지 URL 설정
            }
        }

        return new StudentDetailResponse.ProfileInfo(
                profileImageUrl,
                student.getName(),
                student.getGender(),
                student.getAge(),
                student.getEmail(),
                interestNames);
    }

    private StudentDetailResponse.ProgressDetail buildProgressDetail(
            Long lectureId, Long studentId) {
        // 전체 진도율 계산
        Double totalProgressRate = calculateVideoProgressRate(lectureId, studentId);

        // 총 학습 시간 계산
        Long totalLearningTime =
                videoRepository.sumWatchedSecondsByLectureAndStudent(lectureId, studentId);
        if (totalLearningTime == null) {
            totalLearningTime = 0L;
        }

        // 80% 이상 시청한 영상 개수
        Long completedVideoCount =
                videoProgressRepository.countCompletedVideosByStudentAndLecture(
                        studentId, lectureId);
        Integer watchedVideoCount =
                completedVideoCount != null ? completedVideoCount.intValue() : 0;

        // 최근 수강 강의 목록 (최근 7일, 최대 5개)
        LocalDateTime weekAgo = LocalDateTime.now().minusDays(7);
        List<VideoProgress> recentProgress =
                videoProgressRepository.findByStudentIdAndLectureIdAndUpdatedDtAfter(
                        studentId, lectureId, weekAgo);

        List<StudentDetailResponse.RecentLecture> recentLectures =
                recentProgress.stream()
                        .limit(5)
                        .map(
                                vp -> {
                                    Video video = vp.getVideo();
                                    Double progressRate =
                                            video.getDuration() > 0
                                                    ? (double)
                                                                    Math.min(
                                                                            vp.getPlayedTime(),
                                                                            video.getDuration())
                                                            / video.getDuration()
                                                            * 100
                                                    : 0.0;

                                    return new StudentDetailResponse.RecentLecture(
                                            video.getName(), vp.getUpdatedDt(), progressRate);
                                })
                        .collect(Collectors.toList());

        return new StudentDetailResponse.ProgressDetail(
                totalProgressRate, totalLearningTime, watchedVideoCount, recentLectures);
    }

    private StudentDetailResponse.AssignmentStatus buildAssignmentStatus(
            Long lectureId, Long studentId) {
        // 강의의 총 과제 수 조회
        long totalCount = assignmentRepository.countByLectureId(lectureId);

        if (totalCount == 0) {
            return new StudentDetailResponse.AssignmentStatus(0.0, 0, 0, false);
        }

        // 제출한 과제 수 조회
        long submittedCount =
                assignmentSubmissionRepository.countByStudentIdAndAssignmentLectureId(
                        studentId, lectureId);

        // 제출률 계산
        Double submissionRate = (double) submittedCount / totalCount * 100;

        // 이번 주 제출 여부 확인
        LocalDateTime startOfWeek =
                LocalDateTime.now()
                        .with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
                        .withHour(0)
                        .withMinute(0)
                        .withSecond(0)
                        .withNano(0);

        List<AssignmentSubmission> submissionsThisWeek =
                assignmentSubmissionRepository
                        .findByStudentIdAndAssignmentLectureIdAndCreatedDtAfter(
                                studentId, lectureId, startOfWeek);
        boolean submittedThisWeek = !submissionsThisWeek.isEmpty();

        return new StudentDetailResponse.AssignmentStatus(
                submissionRate, (int) submittedCount, (int) totalCount, submittedThisWeek);
    }
}
