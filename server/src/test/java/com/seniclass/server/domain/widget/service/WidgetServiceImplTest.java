package com.seniclass.server.domain.widget.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.mockStatic;
import static org.mockito.Mockito.when;

import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.auth.service.AuthContext;
import com.seniclass.server.domain.aws.service.S3Service;
import com.seniclass.server.domain.lecture.domain.Assignment;
import com.seniclass.server.domain.lecture.domain.Chapter;
import com.seniclass.server.domain.lecture.domain.Lecture;
import com.seniclass.server.domain.lecture.domain.Review;
import com.seniclass.server.domain.lecture.domain.Video;
import com.seniclass.server.domain.lecture.exception.errorcode.LectureErrorCode;
import com.seniclass.server.domain.lecture.repository.AssignmentRepository;
import com.seniclass.server.domain.lecture.repository.LectureRepository;
import com.seniclass.server.domain.lecture.repository.ReviewRepository;
import com.seniclass.server.domain.lecture.repository.VideoRepository;
import com.seniclass.server.domain.student.domain.AssignmentSubmission;
import com.seniclass.server.domain.student.domain.LectureEnrollment;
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
import com.seniclass.server.domain.widget.dto.response.AssignmentWidgetResponse;
import com.seniclass.server.domain.widget.dto.response.NextVideoWidgetResponse;
import com.seniclass.server.domain.widget.dto.response.QnaWidgetResponse;
import com.seniclass.server.domain.widget.dto.response.ReviewWidgetResponse;
import com.seniclass.server.domain.widget.dto.response.TeacherWidgetResponse;
import com.seniclass.server.global.exception.CommonException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockedStatic;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

@ExtendWith(MockitoExtension.class)
@DisplayName("Widget 서비스 테스트")
class WidgetServiceImplTest {

    @Mock private AssignmentRepository assignmentRepository;
    @Mock private AssignmentSubmissionRepository assignmentSubmissionRepository;
    @Mock private ReviewRepository reviewRepository;
    @Mock private LectureQnaRepository lectureQnaRepository;
    @Mock private StudentRepository studentRepository;
    @Mock private LectureRepository lectureRepository;
    @Mock private CareerRepository careerRepository;
    @Mock private LectureEnrollmentRepository lectureEnrollmentRepository;
    @Mock private S3Service s3Service;
    @Mock private VideoRepository videoRepository;

    @InjectMocks private WidgetServiceImpl widgetService;

    private static final Long LECTURE_ID = 1L;
    private static final Long TEACHER_ID = 1L;
    private static final Long STUDENT_ID = 2L;

    @Test
    @DisplayName("과제 위젯 - 학생이 다가오는 과제와 최근 제출 과제를 조회한다")
    void getAssignmentWidget_Student_Success() {
        // Given
        Teacher teacher = createTeacher();
        Student student = createStudent();
        Lecture lecture = createLecture(teacher);
        Assignment assignment = createAssignment();
        AssignmentSubmission submission = createAssignmentSubmission(assignment);

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(STUDENT_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.STUDENT);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(lectureEnrollmentRepository.findByStudentIdAndLectureId(STUDENT_ID, LECTURE_ID))
                    .thenReturn(Optional.of(mock(LectureEnrollment.class)));
            when(studentRepository.findById(STUDENT_ID)).thenReturn(Optional.of(student));
            when(assignmentRepository.findTopByLectureIdAndDueDateTimeAfterOrderByDueDateTimeAsc(
                            eq(LECTURE_ID), any(LocalDateTime.class)))
                    .thenReturn(Optional.of(assignment));
            when(assignmentSubmissionRepository
                            .findByStudentIdAndAssignmentLectureIdOrderByCreatedDtDesc(
                                    eq(STUDENT_ID), eq(LECTURE_ID), any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(submission)));

            // When
            AssignmentWidgetResponse response = widgetService.getAssignmentWidget(LECTURE_ID);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.upcomingAssignmentId()).isEqualTo(1L);
            assertThat(response.upcomingAssignmentName()).isEqualTo("Test Assignment");
            assertThat(response.recentSubmissionId()).isEqualTo(1L);
        }
    }

    @Test
    @DisplayName("리뷰 위젯 - 평점이 높은 리뷰들을 조회한다")
    void getReviewWidget_Success() {
        // Given
        Teacher teacher = createTeacher();
        Student student = createStudent();
        Lecture lecture = createLecture(teacher);
        Review review = createReview(student, lecture);
        List<Long> lectureIds = List.of(LECTURE_ID);

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(STUDENT_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.STUDENT);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(lectureEnrollmentRepository.findByStudentIdAndLectureId(STUDENT_ID, LECTURE_ID))
                    .thenReturn(Optional.of(mock(LectureEnrollment.class)));
            when(lectureRepository.findByName(lecture.getName())).thenReturn(List.of(lecture));
            when(reviewRepository.findByLectureIdInOrderByRatingDescCreatedDtDesc(
                            eq(lectureIds), any(Pageable.class)))
                    .thenReturn(List.of(review));
            when(reviewRepository.findAverageRatingByLectureIdIn(lectureIds)).thenReturn(4.5);
            when(reviewRepository.countByLectureIdIn(lectureIds)).thenReturn(10);
            when(reviewRepository.calculateStudentReviewRatio(STUDENT_ID)).thenReturn(0.8);

            // When
            ReviewWidgetResponse response = widgetService.getReviewWidget(LECTURE_ID);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.averageRating()).isEqualTo(4.5);
            assertThat(response.totalReviewCount()).isEqualTo(10);
            assertThat(response.topReviews()).hasSize(1);
        }
    }

    @Test
    @DisplayName("QNA 위젯 - 학생이 최근 질문과 내 질문을 조회한다")
    void getQnaWidget_Student_Success() {
        // Given
        Teacher teacher = createTeacher();
        Student student = createStudent();
        Lecture lecture = createLecture(teacher);
        LectureQna qna = createLectureQna(student, lecture);

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(STUDENT_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.STUDENT);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(lectureEnrollmentRepository.findByStudentIdAndLectureId(STUDENT_ID, LECTURE_ID))
                    .thenReturn(Optional.of(mock(LectureEnrollment.class)));
            when(lectureQnaRepository.findByLectureIdOrderByCreatedDtDesc(
                            eq(LECTURE_ID), any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(qna)));
            when(lectureQnaRepository.findByStudentIdAndLectureIdOrderByCreatedDtDesc(
                            eq(STUDENT_ID), eq(LECTURE_ID), any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(qna)));

            // When
            QnaWidgetResponse response = widgetService.getQnaWidget(LECTURE_ID);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.recentQuestions()).hasSize(1);
            assertThat(response.myQuestions()).hasSize(1);
        }
    }

    @Test
    @DisplayName("강사 위젯 - 강사 정보를 조회한다")
    void getTeacherWidget_Success() {
        // Given
        Teacher teacher = createTeacher();
        Lecture lecture = createLecture(teacher);

        when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
        when(s3Service.generatePresignedUrl("profile.jpg")).thenReturn("https://s3-url.com");
        when(lectureQnaRepository.getAnswerPercentByLectureId(LECTURE_ID)).thenReturn(85.0);
        when(reviewRepository.findAverageRatingByLectureId(LECTURE_ID)).thenReturn(4.5);
        when(careerRepository.findCareerNameByTeacherId(TEACHER_ID))
                .thenReturn(Arrays.asList("Career 1", "Career 2"));
        when(lectureRepository.countByTeacherId(TEACHER_ID)).thenReturn(5);
        when(lectureEnrollmentRepository.countByLectureId(LECTURE_ID)).thenReturn(50);
        when(careerRepository.countByTeacherIdAndType(TEACHER_ID, Type.EXPERIENCE)).thenReturn(3);
        when(careerRepository.countByTeacherIdAndType(TEACHER_ID, Type.CERTIFICATE)).thenReturn(2);
        when(reviewRepository.countByLectureTeacherId(TEACHER_ID)).thenReturn(100);

        // When
        TeacherWidgetResponse response = widgetService.getTeacherWidget(LECTURE_ID);

        // Then
        assertThat(response).isNotNull();
        assertThat(response.name()).isEqualTo("Test Teacher");
        assertThat(response.qnaResponseRate()).isEqualTo(85);
        assertThat(response.averageReviewRating()).isEqualTo(4.5);
        assertThat(response.careerList()).hasSize(2);
    }

    @Test
    @DisplayName("다음 비디오 위젯 - 학생이 다음 비디오를 조회한다")
    void getNextVideoWidget_Student_Success() {
        // Given
        Teacher teacher = createTeacher();
        Lecture lecture = createLecture(teacher);
        Video video = createVideo();

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(STUDENT_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.STUDENT);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(lectureEnrollmentRepository.findByStudentIdAndLectureId(STUDENT_ID, LECTURE_ID))
                    .thenReturn(Optional.of(mock(LectureEnrollment.class)));
            when(videoRepository.existsByChapterLectureId(LECTURE_ID)).thenReturn(true);
            when(videoRepository.findNextVideo(
                            eq(LECTURE_ID),
                            eq(STUDENT_ID),
                            any(LocalDateTime.class),
                            any(Pageable.class)))
                    .thenReturn(List.of(video));
            when(s3Service.generatePresignedUrl("thumbnail.jpg"))
                    .thenReturn("https://thumbnail-url.com");

            // When
            NextVideoWidgetResponse response = widgetService.getNextVideoWidget(LECTURE_ID);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.nextVideoId()).isEqualTo(1L);
            assertThat(response.chapterId()).isEqualTo(1L);
            assertThat(response.nextVideoTitle()).isEqualTo("Test Video");
            assertThat(response.thumbnailUrl()).isEqualTo("https://thumbnail-url.com");
        }
    }

    @Test
    @DisplayName("존재하지 않는 강의 조회 시 예외 발생")
    void getAssignmentWidget_LectureNotFound_ThrowsException() {
        // Given
        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(STUDENT_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.STUDENT);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.empty());

            // When & Then
            assertThatThrownBy(() -> widgetService.getAssignmentWidget(LECTURE_ID))
                    .isInstanceOf(CommonException.class)
                    .hasMessage(LectureErrorCode.LECTURE_NOT_FOUND.getMessage());
        }
    }

    @Test
    @DisplayName("학생이 수강하지 않은 강의 조회 시 예외 발생")
    void getAssignmentWidget_StudentNotEnrolled_ThrowsException() {
        // Given
        Teacher teacher = createTeacher();
        Lecture lecture = createLecture(teacher);

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(STUDENT_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.STUDENT);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(lectureEnrollmentRepository.findByStudentIdAndLectureId(STUDENT_ID, LECTURE_ID))
                    .thenReturn(Optional.empty());

            // When & Then
            assertThatThrownBy(() -> widgetService.getAssignmentWidget(LECTURE_ID))
                    .isInstanceOf(CommonException.class)
                    .hasMessage(
                            LectureEnrollmentErrorCode.LECTURE_ENROLLMENT_NOT_FOUND.getMessage());
        }
    }

    @Test
    @DisplayName("강사가 자신의 강의에서 과제를 조회한다")
    void getAssignmentWidget_Teacher_Success() {
        // Given
        Teacher teacher = createTeacher();
        Lecture lecture = createLecture(teacher);
        Assignment assignment = createAssignment();

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(TEACHER_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.TEACHER);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(assignmentRepository.findTopByLectureIdAndDueDateTimeAfterOrderByDueDateTimeAsc(
                            eq(LECTURE_ID), any(LocalDateTime.class)))
                    .thenReturn(Optional.of(assignment));

            // When
            AssignmentWidgetResponse response = widgetService.getAssignmentWidget(LECTURE_ID);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.upcomingAssignmentId()).isEqualTo(1L);
            assertThat(response.upcomingAssignmentName()).isEqualTo("Test Assignment");
            assertThat(response.recentSubmissionId()).isNull(); // 강사는 제출 정보가 없음
        }
    }

    @Test
    @DisplayName("강사가 다른 강사의 강의 조회 시 예외 발생")
    void getAssignmentWidget_TeacherAccessOtherLecture_ThrowsException() {
        // Given
        Teacher otherTeacher = mock(Teacher.class);
        lenient().when(otherTeacher.getId()).thenReturn(999L);
        Lecture lecture = createLecture(otherTeacher);

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(TEACHER_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.TEACHER);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));

            // When & Then
            assertThatThrownBy(() -> widgetService.getAssignmentWidget(LECTURE_ID))
                    .isInstanceOf(CommonException.class)
                    .hasMessage(LectureErrorCode.LECTURE_NOT_FOUND.getMessage());
        }
    }

    @Test
    @DisplayName("리뷰가 없는 경우 기본값 반환")
    void getReviewWidget_NoReviews_ReturnsDefaults() {
        // Given
        Teacher teacher = createTeacher();
        Lecture lecture = createLecture(teacher);
        List<Long> lectureIds = List.of(LECTURE_ID);

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(STUDENT_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.STUDENT);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(lectureEnrollmentRepository.findByStudentIdAndLectureId(STUDENT_ID, LECTURE_ID))
                    .thenReturn(Optional.of(mock(LectureEnrollment.class)));
            when(lectureRepository.findByName(lecture.getName())).thenReturn(List.of(lecture));
            when(reviewRepository.findByLectureIdInOrderByRatingDescCreatedDtDesc(
                            eq(lectureIds), any(Pageable.class)))
                    .thenReturn(List.of());
            when(reviewRepository.findAverageRatingByLectureIdIn(lectureIds)).thenReturn(null);
            when(reviewRepository.countByLectureIdIn(lectureIds)).thenReturn(null);

            // When
            ReviewWidgetResponse response = widgetService.getReviewWidget(LECTURE_ID);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.averageRating()).isEqualTo(0.0);
            assertThat(response.totalReviewCount()).isEqualTo(0);
            assertThat(response.topReviews()).isEmpty();
        }
    }

    @Test
    @DisplayName("QNA 위젯 - 강사는 최근 질문만 조회한다")
    void getQnaWidget_Teacher_OnlyRecentQuestions() {
        // Given
        Teacher teacher = createTeacher();
        Student student = createStudent();
        Lecture lecture = createLecture(teacher);
        LectureQna qna = createLectureQna(student, lecture);

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(TEACHER_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.TEACHER);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(lectureQnaRepository.findByLectureIdOrderByCreatedDtDesc(
                            eq(LECTURE_ID), any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(qna)));

            // When
            QnaWidgetResponse response = widgetService.getQnaWidget(LECTURE_ID);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.recentQuestions()).hasSize(1);
            assertThat(response.myQuestions()).isEmpty(); // 강사는 내 질문이 없음
        }
    }

    @Test
    @DisplayName("강사 위젯 - 널 값이 있는 경우 기본값 처리")
    void getTeacherWidget_WithNullValues_ReturnsDefaults() {
        // Given
        Teacher teacher = createTeacher();
        Lecture lecture = createLecture(teacher);

        when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
        when(s3Service.generatePresignedUrl("profile.jpg")).thenReturn("default-url");
        when(lectureQnaRepository.getAnswerPercentByLectureId(LECTURE_ID)).thenReturn(null);
        when(reviewRepository.findAverageRatingByLectureId(LECTURE_ID)).thenReturn(null);
        when(careerRepository.findCareerNameByTeacherId(TEACHER_ID)).thenReturn(List.of());
        when(lectureRepository.countByTeacherId(TEACHER_ID)).thenReturn(0);
        when(lectureEnrollmentRepository.countByLectureId(LECTURE_ID)).thenReturn(0);
        when(careerRepository.countByTeacherIdAndType(TEACHER_ID, Type.EXPERIENCE)).thenReturn(0);
        when(careerRepository.countByTeacherIdAndType(TEACHER_ID, Type.CERTIFICATE)).thenReturn(0);
        when(reviewRepository.countByLectureTeacherId(TEACHER_ID)).thenReturn(0);

        // When
        TeacherWidgetResponse response = widgetService.getTeacherWidget(LECTURE_ID);

        // Then
        assertThat(response).isNotNull();
        assertThat(response.qnaResponseRate()).isEqualTo(0);
        assertThat(response.averageReviewRating()).isEqualTo(0.0);
        assertThat(response.careerList()).isEmpty();
    }

    @Test
    @DisplayName("다음 비디오 위젯 - 강사가 최근 업로드한 비디오를 조회한다")
    void getNextVideoWidget_Teacher_Success() {
        // Given
        Teacher teacher = createTeacher();
        Lecture lecture = createLecture(teacher);
        Video video = createVideo();

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(TEACHER_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.TEACHER);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(videoRepository.existsByChapterLectureId(LECTURE_ID)).thenReturn(true);
            when(videoRepository.findLatestUploadedForLectureByTeacher(
                            eq(TEACHER_ID),
                            eq(LECTURE_ID),
                            any(LocalDateTime.class),
                            any(Pageable.class)))
                    .thenReturn(List.of(video));
            when(s3Service.generatePresignedUrl("thumbnail.jpg"))
                    .thenReturn("https://thumbnail-url.com");

            // When
            NextVideoWidgetResponse response = widgetService.getNextVideoWidget(LECTURE_ID);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.nextVideoId()).isEqualTo(1L);
            assertThat(response.chapterId()).isEqualTo(1L);
            assertThat(response.nextVideoTitle()).isEqualTo("Test Video");
        }
    }

    @Test
    @DisplayName("다음 비디오 위젯 - 비디오가 없는 경우 null 응답")
    void getNextVideoWidget_NoVideos_ReturnsNull() {
        // Given
        Teacher teacher = createTeacher();
        Lecture lecture = createLecture(teacher);

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(STUDENT_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.STUDENT);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(lectureEnrollmentRepository.findByStudentIdAndLectureId(STUDENT_ID, LECTURE_ID))
                    .thenReturn(Optional.of(mock(LectureEnrollment.class)));
            when(videoRepository.existsByChapterLectureId(LECTURE_ID)).thenReturn(false);

            // When
            NextVideoWidgetResponse response = widgetService.getNextVideoWidget(LECTURE_ID);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.nextVideoId()).isNull();
            assertThat(response.chapterId()).isNull();
            assertThat(response.nextVideoTitle()).isNull();
            assertThat(response.nextVideoDescription()).isNull();
            assertThat(response.thumbnailUrl()).isNull();
        }
    }

    @Test
    @DisplayName("다음 비디오 위젯 - 다음 비디오가 없는 경우 null 응답")
    void getNextVideoWidget_NoNextVideo_ReturnsNull() {
        // Given
        Teacher teacher = createTeacher();
        Lecture lecture = createLecture(teacher);

        try (MockedStatic<AuthContext> authContext = mockStatic(AuthContext.class)) {
            authContext.when(AuthContext::getCurrentUserId).thenReturn(STUDENT_ID);
            authContext.when(AuthContext::getCurrentUserRole).thenReturn(UserRole.STUDENT);

            when(lectureRepository.findById(LECTURE_ID)).thenReturn(Optional.of(lecture));
            when(lectureEnrollmentRepository.findByStudentIdAndLectureId(STUDENT_ID, LECTURE_ID))
                    .thenReturn(Optional.of(mock(LectureEnrollment.class)));
            when(videoRepository.existsByChapterLectureId(LECTURE_ID)).thenReturn(true);
            when(videoRepository.findNextVideo(
                            eq(LECTURE_ID),
                            eq(STUDENT_ID),
                            any(LocalDateTime.class),
                            any(Pageable.class)))
                    .thenReturn(List.of());

            // When
            NextVideoWidgetResponse response = widgetService.getNextVideoWidget(LECTURE_ID);

            // Then
            assertThat(response).isNotNull();
            assertThat(response.nextVideoId()).isNull();
            assertThat(response.chapterId()).isNull();
            assertThat(response.nextVideoTitle()).isNull();
            assertThat(response.nextVideoDescription()).isNull();
            assertThat(response.thumbnailUrl()).isNull();
        }
    }

    // Helper methods
    private Teacher createTeacher() {
        Teacher teacher = mock(Teacher.class);
        lenient().when(teacher.getId()).thenReturn(TEACHER_ID);
        lenient().when(teacher.getName()).thenReturn("Test Teacher");
        lenient().when(teacher.getInstruction()).thenReturn("Test Instruction");
        lenient().when(teacher.getImageKey()).thenReturn("profile.jpg");
        return teacher;
    }

    private Student createStudent() {
        Student student = mock(Student.class);
        lenient().when(student.getId()).thenReturn(STUDENT_ID);
        lenient().when(student.getName()).thenReturn("Test Student");
        return student;
    }

    private Lecture createLecture(Teacher teacher) {
        Lecture lecture = mock(Lecture.class);
        lenient().when(lecture.getId()).thenReturn(LECTURE_ID);
        lenient().when(lecture.getName()).thenReturn("Test Lecture");
        lenient().when(lecture.getTeacher()).thenReturn(teacher);
        return lecture;
    }

    private Assignment createAssignment() {
        Assignment assignment = mock(Assignment.class);
        lenient().when(assignment.getId()).thenReturn(1L);
        lenient().when(assignment.getName()).thenReturn("Test Assignment");
        lenient().when(assignment.getInstruction()).thenReturn("Assignment Instruction");
        lenient().when(assignment.getDueDateTime()).thenReturn(LocalDateTime.now().plusDays(7));
        return assignment;
    }

    private AssignmentSubmission createAssignmentSubmission(Assignment assignment) {
        AssignmentSubmission submission = mock(AssignmentSubmission.class);
        lenient().when(submission.getId()).thenReturn(1L);
        lenient().when(submission.getContent()).thenReturn("Submission Content");
        lenient().when(submission.getFileUrl()).thenReturn("file-url");
        lenient().when(submission.getFeedback()).thenReturn("Feedback");
        lenient().when(submission.getCreatedDt()).thenReturn(LocalDateTime.now().minusDays(1));
        lenient().when(submission.getAssignment()).thenReturn(assignment);
        return submission;
    }

    private Review createReview(Student student, Lecture lecture) {
        Review review = mock(Review.class);
        lenient().when(review.getId()).thenReturn(1L);
        lenient().when(review.getRating()).thenReturn(5.0);
        lenient().when(review.getContent()).thenReturn("Great lecture!");
        lenient().when(review.getStudent()).thenReturn(student);
        lenient().when(review.getLecture()).thenReturn(lecture);
        return review;
    }

    private LectureQna createLectureQna(Student student, Lecture lecture) {
        LectureQna qna = mock(LectureQna.class);
        lenient().when(qna.getId()).thenReturn(1L);
        lenient().when(qna.getQuestionTitle()).thenReturn("Test Question");
        lenient().when(qna.getAnswer()).thenReturn("Test Answer");
        lenient().when(qna.getStudent()).thenReturn(student);
        lenient().when(qna.getLecture()).thenReturn(lecture);
        lenient().when(qna.getCreatedDt()).thenReturn(LocalDateTime.now().minusDays(1));
        return qna;
    }

    private Video createVideo() {
        Video video = mock(Video.class);
        Chapter chapter = mock(Chapter.class);

        lenient().when(video.getId()).thenReturn(1L);
        lenient().when(video.getName()).thenReturn("Test Video");
        lenient().when(video.getDescription()).thenReturn("Video Description");
        lenient().when(video.getThumbnailKey()).thenReturn("thumbnail.jpg");
        lenient()
                .when(video.getPublicationDateTime())
                .thenReturn(LocalDateTime.now().minusHours(1)); // 1시간 전 공개
        lenient().when(video.getChapter()).thenReturn(chapter);
        lenient().when(chapter.getId()).thenReturn(1L);

        return video;
    }
}
