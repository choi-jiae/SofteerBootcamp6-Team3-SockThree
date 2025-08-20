package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.aws.service.S3Service;
import com.seniclass.server.domain.lecture.domain.Chapter;
import com.seniclass.server.domain.lecture.domain.Lecture;
import com.seniclass.server.domain.lecture.domain.UploadTime;
import com.seniclass.server.domain.lecture.domain.Video;
import com.seniclass.server.domain.lecture.dto.request.VideoUploadRequest;
import com.seniclass.server.domain.lecture.dto.response.VideoStreamResponse;
import com.seniclass.server.domain.lecture.dto.response.VideoUploadResponse;
import com.seniclass.server.domain.lecture.exception.errorcode.ChapterErrorCode;
import com.seniclass.server.domain.lecture.exception.errorcode.LectureErrorCode;
import com.seniclass.server.domain.lecture.exception.errorcode.VideoErrorCode;
import com.seniclass.server.domain.lecture.repository.ChapterRepository;
import com.seniclass.server.domain.lecture.repository.LectureRepository;
import com.seniclass.server.domain.lecture.repository.VideoRepository;
import com.seniclass.server.domain.student.exception.errorcode.LectureEnrollmentErrorCode;
import com.seniclass.server.domain.student.repository.LectureEnrollmentRepository;
import com.seniclass.server.domain.user.domain.User;
import com.seniclass.server.domain.user.exception.errorcode.UserErrorCode;
import com.seniclass.server.domain.user.repository.UserRepository;
import com.seniclass.server.global.exception.CommonException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.nio.file.Path;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import software.amazon.awssdk.services.cloudfront.CloudFrontUtilities;
import software.amazon.awssdk.services.cloudfront.cookie.CookiesForCustomPolicy;
import software.amazon.awssdk.services.cloudfront.model.CustomSignerRequest;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class VideoServiceImpl implements VideoService {

    private final VideoRepository videoRepository;
    private final ChapterRepository chapterRepository;
    private final S3Service s3Service;
    private final UploadTimeService uploadTimeService;
    private final LectureEnrollmentRepository lectureEnrollmentRepository;
    private final CloudFrontUtilities cfUtil = CloudFrontUtilities.create();
    private final UserRepository userRepository;
    private final LectureRepository lectureRepository;

    @Value("${aws.cloudfront.key-pair-id}")
    private String cloudFrontKeyPairId;

    @Value("${aws.cloudfront.private-key-path}")
    private String cloudFrontPrivateKeyPath;

    @Override
    public VideoUploadResponse createVideoForUpload(
            Long userId, Long lectureId, Long chapterId, VideoUploadRequest request) {
        // 1. Chapter 존재 확인
        Chapter chapter =
                chapterRepository
                        .findById(chapterId)
                        .orElseThrow(() -> new CommonException(ChapterErrorCode.CHAPTER_NOT_FOUND));

        // 2. 강의 ID 일치 확인
        if (!Objects.equals(chapter.getLecture().getId(), lectureId)) {
            throw new CommonException(LectureErrorCode.LECTURE_NOT_FOUND);
        }

        // 3. 강사 권한 확인 (Chapter의 Lecture 소유자가 현재 사용자인지)
        if (!Objects.equals(chapter.getLecture().getTeacher().getId(), userId)) {
            throw new CommonException(UserErrorCode.USER_NOT_AUTHORIZED);
        }

        // 4. UploadTime을 기반으로 다음 공개 일정 계산
        LocalDateTime publicationDateTime = calculateNextPublicationDateTime(chapter.getLecture());

        // 5. 임시 S3 키로 Video 엔티티 생성 (나중에 실제 videoId로 업데이트)
        String tempS3Key = generateTempS3Key(lectureId, chapterId);
        Video video =
                Video.createVideo(
                        request.title(),
                        request.description(),
                        request.duration(),
                        tempS3Key,
                        publicationDateTime,
                        chapter);

        Video savedVideo = videoRepository.save(video);

        // 6. 실제 videoId로 S3 키 생성 및 업데이트
        String actualS3Key = generateActualS3Key(lectureId, chapterId, savedVideo.getId());
        savedVideo.updateUploadPath(actualS3Key);
        videoRepository.save(savedVideo);

        // 7. Upload Presigned URL 생성 (동영상 파일용)
        String uploadPresignedUrl = s3Service.generateUploadPresignedUrl(actualS3Key, "video/mp4");

        log.info(
                "Video created for upload: videoId={}, s3Key={}, lectureId={}, chapterId={}",
                savedVideo.getId(),
                actualS3Key,
                lectureId,
                chapterId);

        return new VideoUploadResponse(savedVideo.getId(), uploadPresignedUrl, actualS3Key);
    }

    @Override
    public void finalizeVideoUpload(
            Long lectureId,
            Long chapterId,
            Long videoId,
            String streamingPath,
            String thumbnailKey) {
        Video video =
                videoRepository
                        .findById(videoId)
                        .orElseThrow(() -> new CommonException(VideoErrorCode.VIDEO_NOT_FOUND));

        // streamingPath가 null인 경우 기본 경로 생성
        if (streamingPath == null) {
            streamingPath =
                    String.format(
                            "lectures/%d/chapters/%d/video/%d/hls", lectureId, chapterId, videoId);
        }

        video.finalizeVideoUpload(streamingPath, thumbnailKey);
        videoRepository.save(video);

        log.info(
                "Video upload finalized: videoId={}, streamingPath={}, thumbnailKey={}",
                videoId,
                streamingPath,
                thumbnailKey);
    }

    @Override
    public VideoStreamResponse getVideoStreamUrl(
            Long userId,
            Long lectureId,
            Long chapterId,
            Long videoId,
            HttpServletResponse response) {

        User user =
                userRepository
                        .findById(userId)
                        .orElseThrow(() -> new CommonException(UserErrorCode.USER_NOT_FOUND));

        // 요청자 확인 및 권한 검증
        if (user.getRole() == UserRole.TEACHER) {
            Lecture lecture =
                    lectureRepository
                            .findById(lectureId)
                            .orElseThrow(
                                    () -> new CommonException(LectureErrorCode.LECTURE_NOT_FOUND));
        } else {
            lectureEnrollmentRepository
                    .findByStudentIdAndLectureId(userId, lectureId)
                    .orElseThrow(
                            () ->
                                    new CommonException(
                                            LectureEnrollmentErrorCode
                                                    .LECTURE_ENROLLMENT_NOT_FOUND));
        }

        // 2. Video 엔티티 조회
        Video video =
                videoRepository
                        .findByChapterIdAndChapterLectureIdAndId(chapterId, lectureId, videoId)
                        .orElseThrow(() -> new CommonException(VideoErrorCode.VIDEO_NOT_FOUND));

        // 3. Video가 스트리밍 가능한 상태인지 확인
        if (!video.getStreamable() || video.getPublicationDateTime().isAfter(LocalDateTime.now())) {
            throw new CommonException(VideoErrorCode.VIDEO_NOT_STREAMABLE);
        }

        // 4. Signed Cookie 설정
        CookiesForCustomPolicy cookies = getSignedCookies(lectureId, chapterId, videoId);

        // 5) Set-Cookie 헤더 세팅 (중요 속성 포함)
        response.addHeader(
                "Set-Cookie", toSetCookie("CloudFront-Policy", cookies.policyHeaderValue()));
        response.addHeader(
                "Set-Cookie",
                toSetCookie("CloudFront-Key-Pair-Id", cookies.keyPairIdHeaderValue()));
        response.addHeader(
                "Set-Cookie", toSetCookie("CloudFront-Signature", cookies.signatureHeaderValue()));

        // 6. 썸네일 URL 생성
        String thumbnailUrl = null;
        if (video.getThumbnailKey() != null) {
            thumbnailUrl = s3Service.generatePresignedUrl(video.getThumbnailKey());
        }

        return new VideoStreamResponse(video.getStreamingPath() + "/index.m3u8", thumbnailUrl);
    }

    @Override
    public void refreshVideoSignedCookie(
            Long lectureId,
            Long chapterId,
            Long videoId,
            HttpServletRequest request,
            HttpServletResponse response) {

        // TODO 유효성 검증 추가 필요

        Map<String, String> ck = readCookies(request);
        String policyB64 = ck.get("CloudFront-Policy");
        String sig = ck.get("CloudFront-Signature");
        String kid = ck.get("CloudFront-Key-Pair-Id");

        if (policyB64 == null || sig == null || kid == null) {
            throw new CommonException(VideoErrorCode.VIDEO_ACCESS_DENIED);
        }

        // CloudFront 서명 쿠키 생성 (Custom Policy)
        CookiesForCustomPolicy cookies = getSignedCookies(lectureId, chapterId, videoId);

        // Set-Cookie 3개를 각각 추가 (덮어쓰기 방지: addHeader)
        response.addHeader(
                "Set-Cookie", toSetCookie("CloudFront-Policy", cookies.policyHeaderValue()));
        response.addHeader(
                "Set-Cookie",
                toSetCookie("CloudFront-Key-Pair-Id", cookies.keyPairIdHeaderValue()));
        response.addHeader(
                "Set-Cookie", toSetCookie("CloudFront-Signature", cookies.signatureHeaderValue()));
    }

    /** 임시 S3 키 생성 (Video 엔티티 생성용) */
    private String generateTempS3Key(Long lectureId, Long chapterId) {
        long timestamp = System.currentTimeMillis();
        return String.format(
                "lectures/%d/chapters/%d/video/temp_%d/full", lectureId, chapterId, timestamp);
    }

    /** 실제 S3 키 생성: lectures/{lectureId}/chapters/{chapterId}/video/{videoId}/full */
    private String generateActualS3Key(Long lectureId, Long chapterId, Long videoId) {
        return String.format(
                "lectures/%d/chapters/%d/video/%d/full", lectureId, chapterId, videoId);
    }

    /**
     * UploadTime을 기반으로 다음 공개 일정을 계산: - 강좌 시작 전이면 startDate 이후 첫 업로드 시간 - 강좌 시작 후면 현재(now) 이후 가장 가까운
     * 업로드 시간
     */
    private LocalDateTime calculateNextPublicationDateTime(Lecture lecture) {

        List<UploadTime> uploadTimes = uploadTimeService.getAllUploadTimesEntity(lecture);
        LocalDateTime now = LocalDateTime.now();

        // 1) 기준 시각(base) 결정: 강좌 시작 전이면 startDate 00:00, 아니면 now
        LocalDateTime base = now;
        LocalDate startDate = lecture.getStartDate(); // LocalDate
        LocalDateTime startAt = startDate.atStartOfDay();

        if (now.isBefore(startAt)) {
            base = startAt;
        }

        LocalDateTime nextPublicationTime = null;

        for (UploadTime uploadTime : uploadTimes) {
            DayOfWeek targetDayOfWeek = uploadTime.getDayOfWeek();
            LocalTime targetTime = uploadTime.getScheduledAt();

            // 2) 앵커 주(week)에서 target 요일·시각 계산
            LocalDateTime candidate =
                    base.with(TemporalAdjusters.nextOrSame(targetDayOfWeek))
                            .with(targetTime)
                            .withSecond(0)
                            .withNano(0);

            // 3) 앵커 시간보다 과거/동일이면 다음 주로 이동
            if (!candidate.isAfter(base)) {
                candidate = candidate.plusWeeks(1);
            }

            // 4) 가장 가까운 후보 선택
            if (nextPublicationTime == null || candidate.isBefore(nextPublicationTime)) {
                nextPublicationTime = candidate;
            }
        }

        return nextPublicationTime;
    }

    private CookiesForCustomPolicy getSignedCookies(Long lectureId, Long chapterId, Long videoId) {
        // 1) 접근 경로 패턴과 만료 시각
        String resourcePattern =
                "https://cdn.senicle.com/lectures/"
                        + lectureId
                        + "/chapters/"
                        + chapterId
                        + "/video/"
                        + videoId
                        + "/hls/*";
        Instant expiresAt = Instant.now().plus(120, ChronoUnit.SECONDS); // TTL 120초

        // 2) Private Key 파일 경로 & CloudFront 공개키 ID(콘솔에 보이는 Public Key Id)
        Path privateKey = Path.of(cloudFrontPrivateKeyPath);
        String keyPairId = cloudFrontKeyPairId;

        // 3) CustomSignerRequest 생성
        try {
            CustomSignerRequest req =
                    CustomSignerRequest.builder()
                            // URL 하나가 아니라 "경로 패턴"을 쿠키로 보호 (세그먼트 전체 커버)
                            .resourceUrl(resourcePattern)
                            .privateKey(privateKey)
                            .keyPairId(keyPairId)
                            .expirationDate(expiresAt)
                            .build();

            log.debug("Stream Requested URL : {}", resourcePattern);

            // 4) 쿠키 3종 생성
            return cfUtil.getCookiesForCustomPolicy(req);
        } catch (Exception e) {
            log.error("Failed to create CustomSignerRequest", e);
            throw new CommonException(VideoErrorCode.VIDEO_SIGNING_FAILED);
        }
    }

    private String toSetCookie(String name, String value) {
        int maxAge = 120; // 만료와 동일하게
        return name
                + "="
                + value
                + "; Domain=.senicle.com; Path=/; Max-Age="
                + maxAge
                + "; HttpOnly; Secure; SameSite=None";
    }

    private Map<String, String> readCookies(HttpServletRequest req) {
        Map<String, String> map = new HashMap<>();
        Cookie[] cookies = req.getCookies();
        if (cookies == null) return map;
        for (Cookie c : cookies) map.put(c.getName(), c.getValue());
        return map;
    }
}
