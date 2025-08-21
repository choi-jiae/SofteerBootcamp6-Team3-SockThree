package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.auth.service.AuthContext;
import com.seniclass.server.domain.aws.service.S3Service;
import com.seniclass.server.domain.category.domain.SubCategory;
import com.seniclass.server.domain.category.repository.SubCategoryRepository;
import com.seniclass.server.domain.lecture.domain.*;
import com.seniclass.server.domain.lecture.dto.request.LectureCreateRequest;
import com.seniclass.server.domain.lecture.dto.request.LectureUpdateRequest;
import com.seniclass.server.domain.lecture.dto.response.*;
import com.seniclass.server.domain.lecture.exception.errorcode.LectureErrorCode;
import com.seniclass.server.domain.lecture.repository.AssignmentRepository;
import com.seniclass.server.domain.lecture.repository.ChapterRepository;
import com.seniclass.server.domain.lecture.repository.LectureRepository;
import com.seniclass.server.domain.lecture.repository.LectureStatsRepository;
import com.seniclass.server.domain.lecture.repository.VideoRepository;
import com.seniclass.server.domain.student.exception.errorcode.LectureEnrollmentErrorCode;
import com.seniclass.server.domain.student.repository.AssignmentSubmissionRepository;
import com.seniclass.server.domain.student.repository.LectureBookmarkRepository;
import com.seniclass.server.domain.student.repository.LectureEnrollmentRepository;
import com.seniclass.server.domain.student.repository.VideoProgressRepository;
import com.seniclass.server.domain.teacher.domain.Teacher;
import com.seniclass.server.domain.teacher.repository.TeacherRepository;
import com.seniclass.server.domain.user.exception.errorcode.UserErrorCode;
import com.seniclass.server.global.exception.CommonException;
import com.seniclass.server.global.service.FileStorageService;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class LectureServiceImpl implements LectureService {

    private final UploadTimeService uploadTimeService;
    private final LectureRepository lectureRepository;
    private final LectureStatsRepository lectureStatsRepository;
    private final SubCategoryRepository subCategoryRepository;
    private final TeacherRepository teacherRepository;
    private final WidgetSettingService widgetSettingService;
    private final FileStorageService fileStorageService;
    private final S3Service s3Service;
    private final LectureEnrollmentRepository lectureEnrollmentRepository;
    private final VideoProgressRepository videoProgressRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository assignmentSubmissionRepository;
    private final VideoRepository videoRepository;
    private final LectureBookmarkRepository lectureBookmarkRepository;
    private final ChapterRepository chapterRepository;

    @Override
    public LectureResponse createLecture(
            Long userId, LectureCreateRequest request, MultipartFile file) {
        request.validateDateOrder();

        SubCategory subCategory =
                subCategoryRepository
                        .findById(request.subCategoryId())
                        .orElseThrow(
                                () -> new CommonException(LectureErrorCode.SUB_CATEGORY_NOT_FOUND));
        Integer cohort =
                lectureRepository
                        .findTopByNameOrderByCohortDesc(request.name())
                        .map(lecture -> lecture.getCohort() + 1)
                        .orElse(1);

        Teacher teacher =
                teacherRepository
                        .findById(userId)
                        .orElseThrow(() -> new CommonException(UserErrorCode.USER_NOT_FOUND));

        String imageKey = fileStorageService.storeFile(file, "lectures/images");
        log.info("파일 저장 완료: S3 key = {}", imageKey);

        Lecture lecture =
                Lecture.createLecture(
                        subCategory,
                        request.name(),
                        cohort,
                        request.level(),
                        request.startDate(),
                        request.endDate(),
                        request.maxStudent(),
                        request.fee(),
                        request.instruction(),
                        request.description(),
                        imageKey,
                        teacher);

        Lecture savedLecture = lectureRepository.save(lecture);

        // 강의 생성 시 LectureStats 자동 생성 (새 강의용)
        LectureStats lectureStats = LectureStats.createLectureStats(savedLecture, 0, 0.0, 0, 0);
        lectureStatsRepository.save(lectureStats);

        log.info("강의 통계 초기 데이터 생성 완료: lectureId={}", savedLecture.getId());

        request.uploadTimeList()
                .forEach(
                        uploadTime -> {
                            uploadTimeService.createUploadTime(uploadTime, savedLecture);
                        });

        widgetSettingService.createDefaultWidgetSettings(savedLecture);

        String presignedImageURL = fileStorageService.getFileUrl(imageKey);

        List<UploadTime> uploadTimeList = uploadTimeService.getAllUploadTimesEntity(savedLecture);
        List<UploadTimeResponse> uploadTimeResponseList =
                uploadTimeList.stream().map(UploadTimeResponse::from).toList();

        return LectureResponse.of(savedLecture, presignedImageURL, uploadTimeResponseList);
    }

    @Override
    @Transactional(readOnly = true)
    public LectureResponse getLecture(Long lectureId) {
        Lecture lecture = getLectureEntity(lectureId);
        String presignedImageURL = fileStorageService.getFileUrl(lecture.getImageKey());

        List<UploadTime> uploadTimeList = uploadTimeService.getAllUploadTimesEntity(lecture);
        List<UploadTimeResponse> uploadTimeResponseList =
                uploadTimeList.stream().map(UploadTimeResponse::from).toList();

        return LectureResponse.of(lecture, presignedImageURL, uploadTimeResponseList);
    }

    @Override
    public LectureResponse updateLecture(
            Long userId, Long lectureId, LectureUpdateRequest request, MultipartFile file) {

        Lecture lecture = getLectureEntity(lectureId);

        if (!lecture.getTeacher().getId().equals(userId)) {
            throw new CommonException(UserErrorCode.USER_NOT_AUTHORIZED);
        }

        SubCategory subCategory =
                subCategoryRepository
                        .findById(request.subCategoryId())
                        .orElseThrow(
                                () -> new CommonException(LectureErrorCode.SUB_CATEGORY_NOT_FOUND));

        String imageKey = lecture.getImageKey();
        if (file != null && !file.isEmpty()) {
            fileStorageService.deleteFile(imageKey);
            imageKey = fileStorageService.storeFile(file, "lectures/images");
            log.info("파일 저장 완료: S3 key = {}", imageKey);
        }

        lecture.updateLecture(
                subCategory,
                request.level(),
                request.startDate(),
                request.endDate(),
                request.maxStudent(),
                request.instruction(),
                request.description(),
                imageKey);

        List<UploadTime> uploadTimeList = uploadTimeService.getAllUploadTimesEntity(lecture);
        List<UploadTimeResponse> uploadTimeResponseList =
                uploadTimeList.stream().map(UploadTimeResponse::from).toList();

        String presignedImageURL = fileStorageService.getFileUrl(imageKey);
        return LectureResponse.of(lecture, presignedImageURL, uploadTimeResponseList);
    }

    public void deleteLecture(Long lectureId) {
        lectureRepository.deleteById(lectureId);
    }

    public LectureInfoWidgetResponse getLectureInfoWidget(Long lectureId) {
        Lecture lecture = getLectureEntity(lectureId);

        List<UploadTime> uploadTimeList = uploadTimeService.getAllUploadTimesEntity(lecture);
        List<UploadTimeResponse> uploadTimeResponses =
                uploadTimeList.stream().map(UploadTimeResponse::from).toList();

        return LectureInfoWidgetResponse.from(lecture, uploadTimeResponses);
    }

    public MyLectureStatusWidgetResponse getMyLectureStatusWidget(Long userId, Long lectureId) {

        // 1. 유저가 수강중인 강의인지 확인
        lectureEnrollmentRepository
                .findByStudentIdAndLectureId(userId, lectureId)
                .orElseThrow(
                        () ->
                                new CommonException(
                                        LectureEnrollmentErrorCode.LECTURE_ENROLLMENT_NOT_FOUND));

        // 2. 유저의 해당 강의에 대한 동영상 수강정보로 부터 강의 진행률 확인
        Long totalLectureDuration = videoRepository.getTotalDurationByLectureId(lectureId);
        Long totalWatchedDuration =
                videoRepository.sumWatchedSecondsByLectureAndStudent(lectureId, userId);

        Integer lectureProgressRate =
                totalLectureDuration == 0
                        ? 0
                        : (int) ((totalWatchedDuration * 100) / totalLectureDuration);

        // 3. 해당 강의의 동영상 개수 반환
        Integer lectureVideoCount = videoRepository.countByChapterLectureId(lectureId).intValue();

        // 4. 해당 주차 과제 기한 / 과제 이름 / 과제 제출 여부 확인

        // 다음 주 월요일 00:00 을 찾기
        ZoneId KST = ZoneId.of("Asia/Seoul");
        LocalDateTime now = LocalDateTime.now(KST);
        LocalDate nextMonday =
                LocalDate.now(KST)
                        .with(
                                java.time.temporal.TemporalAdjusters.next(
                                        java.time.DayOfWeek.MONDAY));
        LocalDateTime nextMondayStart = nextMonday.atStartOfDay();

        Assignment assignment =
                assignmentRepository.findFirstByDueThisWeek(lectureId, now, nextMondayStart);

        if (assignment == null) {
            // 이번 주에 제출할 과제가 없는 경우, null로 설정
            return MyLectureStatusWidgetResponse.of(
                    lectureProgressRate, totalWatchedDuration, lectureVideoCount);
        }

        Boolean isAssignmentSubmitted =
                assignmentSubmissionRepository.existsByStudentIdAndAssignmentId(
                        userId, assignment.getId());

        return MyLectureStatusWidgetResponse.of(
                lectureProgressRate,
                totalWatchedDuration,
                lectureVideoCount,
                assignment.getDueDateTime(),
                assignment.getName(),
                isAssignmentSubmitted);
    }

    public LectureBannerResponse getLectureBanner(Long lectureId) {
        Lecture lecture = getLectureEntity(lectureId);
        // 1. 강의 이미지 Presigned URL 생성
        String presignedImageURL = fileStorageService.getFileUrl(lecture.getImageKey());

        // 2. 강의 찜 개수 확인
        Integer bookMarkCount = lectureBookmarkRepository.countByLectureId(lectureId);

        // 3. 강의 최대 수강 인원, 현재 수강 인원 확인
        Integer maxStudentCount = lecture.getMaxStudent();
        Integer enrolledStudentCount = lectureEnrollmentRepository.countByLectureId(lectureId);

        // 4. 강의 기간 계산 ( 개월 단위 )
        LocalDate startDate = lecture.getStartDate();
        LocalDate endDate = lecture.getEndDate();
        Integer lectureDuration = (int) startDate.until(endDate).toTotalMonths() + 1;

        return LectureBannerResponse.of(
                lectureId,
                presignedImageURL,
                lecture.getName(),
                lecture.getCohort(),
                bookMarkCount,
                maxStudentCount,
                enrolledStudentCount,
                lecture.getSubCategory().getMainCategory(),
                lecture.getSubCategory(),
                lectureDuration);
    }

    @Override
    public LectureAverageInfoResponse getLectureAverageInfo(Long subCategoryId) {
        SubCategory subCategory =
                subCategoryRepository
                        .findById(subCategoryId)
                        .orElseThrow(
                                () -> new CommonException(LectureErrorCode.SUB_CATEGORY_NOT_FOUND));

        // 동일한 서브 카테고리를 갖는 강좌가 등록되어 있는지 확인
        Long lectureCount = lectureRepository.countBySubCategoryId(subCategoryId);
        if (lectureCount == 0) {
            throw new CommonException(LectureErrorCode.LECTURE_NOT_FOUND);
        }

        // 평균 수강료, 평균 최대 인원 수 조회
        Integer averageFee =
                (lectureRepository.averageFeeBySubCategoryId(subCategoryId).intValue() / 100) * 100;

        Integer averageMaxStudent =
                lectureRepository.averageMaxStudentBySubCategoryId(subCategoryId).intValue();

        return LectureAverageInfoResponse.of(
                subCategoryId, subCategory.getName(), averageMaxStudent, averageFee);
    }

    @Transactional(readOnly = true)
    public LectureCurriculumResponse getLectureCurriculum(Long lectureId) {
        Lecture lecture = getLectureEntity(lectureId);

        // 1) 권한 체크 (원래 로직 유지)
        UserRole currentUserRole = AuthContext.getCurrentUserRole();
        if (currentUserRole == UserRole.STUDENT) {
            lectureEnrollmentRepository
                    .findByStudentIdAndLectureId(AuthContext.getCurrentUserId(), lectureId)
                    .orElseThrow(
                            () ->
                                    new CommonException(
                                            LectureEnrollmentErrorCode
                                                    .LECTURE_ENROLLMENT_NOT_FOUND));
        } else if (currentUserRole == UserRole.TEACHER) {
            if (!lecture.getTeacher().getId().equals(AuthContext.getCurrentUserId())) {
                throw new CommonException(UserErrorCode.USER_NOT_AUTHORIZED);
            }
        }

        // 2) 챕터/비디오 한 번에 로드
        List<Chapter> chapters = chapterRepository.findAllByLectureIdOrderByCreatedDtAsc(lectureId);

        List<Video> videos = videoRepository.findAllWithChapterByLectureId(lectureId);

        // 3) chapterId -> List<Video> 로 그룹핑
        Map<Long, List<Video>> videosByChapterId =
                videos.stream()
                        .collect(
                                Collectors.groupingBy(
                                        v -> v.getChapter().getId(),
                                        LinkedHashMap::new, // 키(챕터) 삽입 순서 보존
                                        Collectors.toCollection(ArrayList::new) // 값(비디오)도 만난 순서 보존
                                        ));

        // 4) 챕터별로 해당 비디오만 DTO 변환
        List<LectureCurriculumResponse.ChapterCurriculumResponse> chapterResponses =
                chapters.stream()
                        .map(
                                ch -> {
                                    List<Video> chapterVideos =
                                            videosByChapterId.getOrDefault(ch.getId(), List.of());
                                    List<LectureCurriculumResponse.VideoCurriculumResponse>
                                            videoDtos =
                                                    chapterVideos.stream()
                                                            .map(
                                                                    video -> {
                                                                        String thumbnailUrl = null;
                                                                        if (video.getThumbnailKey()
                                                                                != null) {
                                                                            thumbnailUrl =
                                                                                    s3Service
                                                                                            .generatePresignedUrl(
                                                                                                    video
                                                                                                            .getThumbnailKey());
                                                                        }
                                                                        return LectureCurriculumResponse
                                                                                .VideoCurriculumResponse
                                                                                .from(
                                                                                        video
                                                                                                .getId(),
                                                                                        video
                                                                                                .getName(),
                                                                                        video
                                                                                                .getDescription(),
                                                                                        video
                                                                                                .getDuration(),
                                                                                        video.getCreatedDt()
                                                                                                .toLocalDate(),
                                                                                        video.getPublicationDateTime()
                                                                                                .toLocalDate(),
                                                                                        video
                                                                                                .getStreamable(),
                                                                                        video.getPublicationDateTime()
                                                                                                .isBefore(
                                                                                                        LocalDateTime
                                                                                                                .now()),
                                                                                        thumbnailUrl);
                                                                    })
                                                            .toList();

                                    return LectureCurriculumResponse.ChapterCurriculumResponse.from(
                                            ch.getId(),
                                            ch.getName(),
                                            chapterVideos.size(), // count 쿼리 N+1 피하기
                                            videoDtos);
                                })
                        .toList();

        long totalVideoCount = videos.size();

        return LectureCurriculumResponse.from(lectureId, totalVideoCount, chapterResponses);
    }

    public Page<LectureBannerResponse> getNearlyFullLectures(Pageable pageable) {
        Pageable unsorted =
                PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.unsorted());
        Page<Lecture> lectures = lectureRepository.findAllByCurrentDateAndMaxStudent(unsorted);

        return lectures.map(
                lecture -> {
                    Long lectureId = lecture.getId();

                    // 1. 이미지 presigned URL
                    String presignedImageURL = fileStorageService.getFileUrl(lecture.getImageKey());

                    // 2. 강의 찜 개수
                    Integer bookMarkCount = lectureBookmarkRepository.countByLectureId(lectureId);

                    // 3. 최대 수강 인원, 현재 수강 인원
                    Integer maxStudentCount = lecture.getMaxStudent();
                    Integer enrolledStudentCount =
                            lectureEnrollmentRepository.countByLectureId(lectureId);

                    // 4. 강의 기간(개월 단위)
                    LocalDate startDate = lecture.getStartDate();
                    LocalDate endDate = lecture.getEndDate();
                    Integer lectureDuration = (int) startDate.until(endDate).toTotalMonths() + 1;

                    // 변환
                    return LectureBannerResponse.of(
                            lectureId,
                            presignedImageURL,
                            lecture.getName(),
                            lecture.getCohort(),
                            bookMarkCount,
                            maxStudentCount,
                            enrolledStudentCount,
                            lecture.getSubCategory().getMainCategory(),
                            lecture.getSubCategory(),
                            lectureDuration);
                });
    }

    private Lecture getLectureEntity(Long lectureId) {
        return lectureRepository
                .findById(lectureId)
                .orElseThrow(() -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));
    }
}
