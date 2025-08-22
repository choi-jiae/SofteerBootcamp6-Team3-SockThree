package com.seniclass.server.domain.widget.service;

import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.auth.service.AuthContext;
import com.seniclass.server.domain.aws.service.S3Service;
import com.seniclass.server.domain.lecture.domain.*;
import com.seniclass.server.domain.lecture.dto.response.WidgetSettingResponse;
import com.seniclass.server.domain.lecture.enums.WidgetType;
import com.seniclass.server.domain.lecture.exception.errorcode.LectureErrorCode;
import com.seniclass.server.domain.lecture.repository.AssignmentRepository;
import com.seniclass.server.domain.lecture.repository.LectureRepository;
import com.seniclass.server.domain.lecture.repository.ReviewRepository;
import com.seniclass.server.domain.lecture.repository.VideoRepository;
import com.seniclass.server.domain.lecture.repository.WidgetSettingRepository;
import com.seniclass.server.domain.student.domain.AssignmentSubmission;
import com.seniclass.server.domain.student.domain.LectureQna;
import com.seniclass.server.domain.student.domain.Student;
import com.seniclass.server.domain.student.exception.errorcode.LectureEnrollmentErrorCode;
import com.seniclass.server.domain.student.repository.AssignmentSubmissionRepository;
import com.seniclass.server.domain.student.repository.LectureEnrollmentRepository;
import com.seniclass.server.domain.student.repository.LectureQnaRepository;
import com.seniclass.server.domain.student.repository.StudentRepository;
import com.seniclass.server.domain.teacher.domain.Teacher;
import com.seniclass.server.domain.teacher.enums.Type;
import com.seniclass.server.domain.teacher.repository.CareerRepository;
import com.seniclass.server.domain.user.domain.User;
import com.seniclass.server.domain.user.repository.UserRepository;
import com.seniclass.server.domain.widget.dto.response.*;
import com.seniclass.server.global.exception.CommonException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class WidgetServiceImpl implements WidgetService {

    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository assignmentSubmissionRepository;
    private final ReviewRepository reviewRepository;
    private final LectureQnaRepository lectureQnaRepository;
    private final StudentRepository studentRepository;
    private final LectureRepository lectureRepository;
    private final CareerRepository careerRepository;
    private final LectureEnrollmentRepository lectureEnrollmentRepository;
    private final S3Service s3Service;
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final LectureStatisticsService lectureStatisticsService;
    private final WidgetSettingRepository widgetSettingRepository;

    @Override
    public AssignmentWidgetResponse getAssignmentWidget(Long lectureId) {
        Long currentUserId = AuthContext.getCurrentUserId();
        UserRole currentUserRole = AuthContext.getCurrentUserRole();

        // 강의 존재 여부 확인
        Lecture lecture =
                lectureRepository
                        .findById(lectureId)
                        .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));

        if (currentUserRole == UserRole.TEACHER) {
            // 강사인 경우 자신의 강좌인지 확인
            if (!lecture.getTeacher().getId().equals(currentUserId)) {
                throw new CommonException(LectureErrorCode.LECTURE_NOT_FOUND);
            }

            // 강사는 과제 조회만 가능하고, 제출 관련 정보는 null
            Optional<Assignment> upcomingAssignment =
                    assignmentRepository.findTopByLectureIdAndDueDateTimeAfterOrderByDueDateTimeAsc(
                            lectureId, java.time.LocalDateTime.now());

            return AssignmentWidgetResponse.of(
                    upcomingAssignment.map(Assignment::getId).orElse(null),
                    upcomingAssignment.map(Assignment::getName).orElse(null),
                    upcomingAssignment.map(Assignment::getInstruction).orElse(null),
                    upcomingAssignment.map(Assignment::getDueDateTime).orElse(null),
                    null, // 강사는 제출 정보 조회 불가
                    null,
                    null,
                    null,
                    null,
                    null);
        } else {
            // 학생인 경우 수강 강좌인지 확인
            lectureEnrollmentRepository
                    .findByStudentIdAndLectureId(currentUserId, lectureId)
                    .orElseThrow(
                            () ->
                                    new CommonException(
                                            LectureEnrollmentErrorCode
                                                    .LECTURE_ENROLLMENT_NOT_FOUND));

            // 현재 사용자가 학생인지 확인
            Student student =
                    studentRepository
                            .findById(currentUserId)
                            .orElseThrow(() -> new IllegalArgumentException("학생 정보를 찾을 수 없습니다."));

            // 해당 강의의 마감 기한이 가장 빠른 과제 조회
            Optional<Assignment> upcomingAssignment =
                    assignmentRepository.findTopByLectureIdAndDueDateTimeAfterOrderByDueDateTimeAsc(
                            lectureId, java.time.LocalDateTime.now());

            // 해당 강의에서 가장 최근 제출한 과제 조회
            Pageable recentPageable = PageRequest.of(0, 1);
            Page<AssignmentSubmission> recentSubmissions =
                    assignmentSubmissionRepository
                            .findByStudentIdAndAssignmentLectureIdOrderByCreatedDtDesc(
                                    student.getId(), lectureId, recentPageable);
            Optional<AssignmentSubmission> recentSubmission =
                    recentSubmissions.hasContent()
                            ? Optional.of(recentSubmissions.getContent().get(0))
                            : Optional.empty();

            return AssignmentWidgetResponse.of(
                    upcomingAssignment.map(Assignment::getId).orElse(null),
                    upcomingAssignment.map(Assignment::getName).orElse(null),
                    upcomingAssignment.map(Assignment::getInstruction).orElse(null),
                    upcomingAssignment.map(Assignment::getDueDateTime).orElse(null),
                    recentSubmission.map(AssignmentSubmission::getId).orElse(null),
                    recentSubmission.map(sub -> sub.getAssignment().getName()).orElse(null),
                    recentSubmission.map(AssignmentSubmission::getContent).orElse(null),
                    recentSubmission.map(AssignmentSubmission::getFileUrl).orElse(null),
                    recentSubmission.map(AssignmentSubmission::getFeedback).orElse(null),
                    recentSubmission.map(AssignmentSubmission::getCreatedDt).orElse(null));
        }
    }

    @Override
    public ReviewWidgetResponse getReviewWidget(Long lectureId) {
        Long currentUserId = AuthContext.getCurrentUserId();
        UserRole currentUserRole = AuthContext.getCurrentUserRole();

        // 강의 존재 여부 확인
        Lecture lecture =
                lectureRepository
                        .findById(lectureId)
                        .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));

        if (currentUserRole == UserRole.TEACHER) {
            // 강사인 경우 자신의 강좌인지 확인
            if (!lecture.getTeacher().getId().equals(currentUserId)) {
                throw new CommonException(LectureErrorCode.LECTURE_NOT_FOUND);
            }
        } else {
            // 학생인 경우 수강 강좌인지 확인
            lectureEnrollmentRepository
                    .findByStudentIdAndLectureId(currentUserId, lectureId)
                    .orElseThrow(
                            () ->
                                    new CommonException(
                                            LectureEnrollmentErrorCode
                                                    .LECTURE_ENROLLMENT_NOT_FOUND));
        }

        // 해당 강의의 평점이 높은 리뷰 3개 조회
        Pageable pageable = PageRequest.of(0, 3);
        List<Review> topReviews =
                reviewRepository.findByLectureIdOrderByRatingDescCreatedDtDesc(lectureId, pageable);

        // 강좌의 전체 평균 평점 조회
        Double averageRating = reviewRepository.findAverageRatingByLectureId(lectureId);

        // 강좌의 전체 리뷰 개수 조회
        Integer totalReviewCount = reviewRepository.countByLectureId(lectureId);

        List<ReviewWidgetResponse.ReviewItem> reviewItems =
                topReviews.stream()
                        .map(
                                review -> {
                                    // 각 리뷰 작성자의 전체 수강후기 작성 비율 계산
                                    Double studentReviewRatio =
                                            reviewRepository.calculateStudentReviewRatio(
                                                    review.getStudent().getId());
                                    return new ReviewWidgetResponse.ReviewItem(
                                            review.getId(),
                                            review.getContent(),
                                            review.getRating(),
                                            review.getStudent().getName(),
                                            review.getLecture().getName(),
                                            studentReviewRatio != null ? studentReviewRatio : 0.0);
                                })
                        .collect(Collectors.toList());

        return ReviewWidgetResponse.of(
                reviewItems,
                averageRating != null ? averageRating : 0.0,
                totalReviewCount != null ? totalReviewCount : 0);
    }

    @Override
    public QnaWidgetResponse getQnaWidget(Long lectureId) {
        Long currentUserId = AuthContext.getCurrentUserId();
        UserRole currentUserRole = AuthContext.getCurrentUserRole();

        // 강의 존재 여부 확인
        Lecture lecture =
                lectureRepository
                        .findById(lectureId)
                        .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));

        if (currentUserRole == UserRole.TEACHER) {
            // 강사인 경우 자신의 강좌인지 확인
            if (!lecture.getTeacher().getId().equals(currentUserId)) {
                throw new CommonException(LectureErrorCode.LECTURE_NOT_FOUND);
            }
        } else {
            // 학생인 경우 수강 강좌인지 확인
            lectureEnrollmentRepository
                    .findByStudentIdAndLectureId(currentUserId, lectureId)
                    .orElseThrow(
                            () ->
                                    new CommonException(
                                            LectureEnrollmentErrorCode
                                                    .LECTURE_ENROLLMENT_NOT_FOUND));
        }

        // 해당 강의의 최근 질문 7개 조회
        Pageable recentPageable = PageRequest.of(0, 7);
        Page<LectureQna> recentQuestions =
                lectureQnaRepository.findByLectureIdOrderByCreatedDtDesc(lectureId, recentPageable);

        List<QnaWidgetResponse.QnaItem> recentQnaItems =
                recentQuestions.getContent().stream()
                        .map(
                                qna ->
                                        new QnaWidgetResponse.QnaItem(
                                                qna.getId(),
                                                qna.getQuestionTitle(),
                                                qna.getAnswer(),
                                                qna.getStudent().getName(),
                                                qna.getLecture().getName(),
                                                qna.getCreatedDt(),
                                                currentUserRole == UserRole.STUDENT
                                                        && qna.getStudent()
                                                                .getId()
                                                                .equals(currentUserId) // 학생이고 본인
                                                // 질문인지 확인
                                                ))
                        .collect(Collectors.toList());

        List<QnaWidgetResponse.QnaItem> myQnaItems = new ArrayList<>();

        // 학생인 경우에만 내 질문 조회
        if (currentUserRole == UserRole.STUDENT) {
            // 해당 강의에서 내 질문 최대 7개 조회
            Pageable myPageable = PageRequest.of(0, 7);
            Page<LectureQna> myQuestions =
                    lectureQnaRepository.findByStudentIdAndLectureIdOrderByCreatedDtDesc(
                            currentUserId, lectureId, myPageable);

            myQnaItems =
                    myQuestions.getContent().stream()
                            .map(
                                    qna ->
                                            new QnaWidgetResponse.QnaItem(
                                                    qna.getId(),
                                                    qna.getQuestionTitle(),
                                                    qna.getAnswer(),
                                                    qna.getStudent().getName(),
                                                    qna.getLecture().getName(),
                                                    qna.getCreatedDt(),
                                                    true // 내 질문임
                                                    ))
                            .collect(Collectors.toList());
        }

        return QnaWidgetResponse.of(recentQnaItems, myQnaItems);
    }

    @Override
    public TeacherWidgetResponse getTeacherWidget(Long lectureId) {

        Lecture lecture =
                lectureRepository
                        .findById(lectureId)
                        .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));

        Teacher teacher = lecture.getTeacher();

        // 1. 강사의 이미지 URL 생성
        String imageKey = teacher.getImageKey();
        String presignedImageURL = s3Service.generatePresignedUrl(imageKey);

        // 2. 강사의 답변율 계산
        Double answerRate = lectureQnaRepository.getAnswerPercentByLectureId(lectureId);

        // 3. 강의 평균 리뷰 점수
        Double averageReviewRating = reviewRepository.findAverageRatingByLectureId(lectureId);

        // 4. 강사의 커리어를 리스트로 변환
        List<String> careerList = careerRepository.findCareerNameByTeacherId(teacher.getId());

        // 5. 강사의 강의 수
        Integer totalLectureCount = lectureRepository.countByTeacherId(teacher.getId());

        // 6. 강사의 총 수강생 수
        Integer totalStudentCount = lectureEnrollmentRepository.countByLectureId(lectureId);

        // 7. 강사의 경력 수
        Integer experienceCareerCount =
                careerRepository.countByTeacherIdAndType(teacher.getId(), Type.EXPERIENCE);

        // 8. 강사의 자격증 수
        Integer certificateCareerCount =
                careerRepository.countByTeacherIdAndType(teacher.getId(), Type.CERTIFICATE);

        // 9. 강사의 총 리뷰 수
        Integer totalReviewCount = reviewRepository.countByLectureTeacherId(teacher.getId());

        return TeacherWidgetResponse.of(
                presignedImageURL,
                teacher.getName(),
                answerRate != null ? answerRate.intValue() : 0,
                averageReviewRating != null ? averageReviewRating : 0.0,
                teacher.getInstruction(),
                careerList,
                totalLectureCount,
                totalStudentCount,
                experienceCareerCount,
                certificateCareerCount,
                totalReviewCount);
    }

    @Override
    public NextVideoWidgetResponse getNextVideoWidget(Long userId, Long lectureId) {

        User user = userRepository.getReferenceById(userId);

        Lecture lecture =
                lectureRepository
                        .findById(lectureId)
                        .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));

        // 해당 강의에 동영상이 존재하는지 조회
        if (!videoRepository.existsByChapterLectureId(lectureId)) {
            // 비디오가 없으면 null 값으로 응답 반환
            return NextVideoWidgetResponse.of(null, null, null, null);
        }

        Video video = null;

        if (user.getRole() == UserRole.TEACHER) {
            // 강사가 해당 강의의 동영상을 조회할 수 있는지 확인
            if (!lecture.getTeacher().getId().equals(userId)) {
                throw new CommonException(LectureErrorCode.LECTURE_NOT_FOUND);
            }

            List<Video> teacherVideos =
                    videoRepository.findLatestUploadedForLectureByTeacher(
                            userId, lectureId, LocalDateTime.now(), PageRequest.of(0, 1));

            if (teacherVideos.isEmpty()) {
                // 비디오가 없으면 null 값으로 응답 반환
                return NextVideoWidgetResponse.of(null, null, null, null);
            }

            video = teacherVideos.get(0);

        } else {
            // 수강중인 강좌인지 확인
            lectureEnrollmentRepository
                    .findByStudentIdAndLectureId(userId, lectureId)
                    .orElseThrow(
                            () ->
                                    new CommonException(
                                            LectureEnrollmentErrorCode
                                                    .LECTURE_ENROLLMENT_NOT_FOUND));

            // 다음 동영상 조회 로직 (예시: 현재 시청 중인 동영상 이후의 첫 번째 동영상)
            List<Video> videoList =
                    videoRepository.findNextVideo(
                            lectureId, userId, java.time.LocalDateTime.now(), PageRequest.of(0, 1));

            Optional<Video> nextVideo = videoList.stream().findFirst();

            if (nextVideo.isEmpty()) {
                // 다음 비디오가 없으면 null 값으로 응답 반환
                return NextVideoWidgetResponse.of(null, null, null, null);
            }

            video = nextVideo.get();
        }

        String thumbnailUrl = null;
        if (video.getThumbnailKey() != null) {
            thumbnailUrl = s3Service.generatePresignedUrl(video.getThumbnailKey());
        }

        return NextVideoWidgetResponse.of(
                video.getId(), video.getName(), video.getDescription(), thumbnailUrl);
    }

    private Map<WidgetType, WidgetSettingResponse> getWidgetSettingsMap(Long lectureId) {
        return widgetSettingRepository.findAllByLectureId(lectureId).stream()
                .collect(
                        Collectors.toMap(
                                WidgetSetting::getWidgetType, WidgetSettingResponse::from));
    }

    @Override
    public AllWidgetsResponse getAllWidgets(Long userId, Long lectureId) {
        CompletableFuture<LectureStatisticsResponse> statisticsFuture =
                CompletableFuture.supplyAsync(
                        () -> lectureStatisticsService.getLectureStatistics(lectureId));
        CompletableFuture<AssignmentWidgetResponse> assignmentFuture =
                CompletableFuture.supplyAsync(() -> getAssignmentWidget(lectureId));
        CompletableFuture<ReviewWidgetResponse> reviewFuture =
                CompletableFuture.supplyAsync(() -> getReviewWidget(lectureId));
        CompletableFuture<QnaWidgetResponse> qnaFuture =
                CompletableFuture.supplyAsync(() -> getQnaWidget(lectureId));
        CompletableFuture<TeacherWidgetResponse> teacherFuture =
                CompletableFuture.supplyAsync(() -> getTeacherWidget(lectureId));
        CompletableFuture<NextVideoWidgetResponse> nextVideoFuture =
                CompletableFuture.supplyAsync(() -> getNextVideoWidget(userId, lectureId));

        // 위젯 세팅들을 한 번에 조회
        CompletableFuture<Map<WidgetType, WidgetSettingResponse>> widgetSettingsFuture =
                CompletableFuture.supplyAsync(() -> getWidgetSettingsMap(lectureId));

        CompletableFuture.allOf(
                        statisticsFuture,
                        assignmentFuture,
                        reviewFuture,
                        qnaFuture,
                        teacherFuture,
                        nextVideoFuture,
                        widgetSettingsFuture)
                .join();

        Map<WidgetType, WidgetSettingResponse> widgetSettings = widgetSettingsFuture.join();

        return new AllWidgetsResponse(
                WidgetWithSettingResponse.of(
                        statisticsFuture.join(), widgetSettings.get(WidgetType.STUDENTS_STATUS)),
                WidgetWithSettingResponse.of(
                        assignmentFuture.join(), widgetSettings.get(WidgetType.SUBMISSION)),
                WidgetWithSettingResponse.of(
                        reviewFuture.join(), widgetSettings.get(WidgetType.REVIEW)),
                WidgetWithSettingResponse.of(qnaFuture.join(), widgetSettings.get(WidgetType.QNA)),
                WidgetWithSettingResponse.of(
                        teacherFuture.join(), widgetSettings.get(WidgetType.TEACHER_INFO)),
                WidgetWithSettingResponse.of(
                        nextVideoFuture.join(), widgetSettings.get(WidgetType.NEXT_LECTURE)));
    }
}
