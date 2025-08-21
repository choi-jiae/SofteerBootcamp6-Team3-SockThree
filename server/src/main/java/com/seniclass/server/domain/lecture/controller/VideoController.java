package com.seniclass.server.domain.lecture.controller;

import com.seniclass.server.domain.auth.domain.RequireAuth;
import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.lecture.dto.request.VideoUploadRequest;
import com.seniclass.server.domain.lecture.dto.response.VideoStreamResponse;
import com.seniclass.server.domain.lecture.dto.response.VideoUploadResponse;
import com.seniclass.server.domain.lecture.service.VideoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Video", description = "동영상 관리 API")
@RestController
@RequestMapping("/lectures/{lectureId}/chapters/{chapterId}/video")
@RequiredArgsConstructor
public class VideoController {

    private final VideoService videoService;

    @Operation(
            summary = "동영상 업로드 요청 (강사)",
            description =
                    "강사가 동영상 업로드를 위한 Video 엔티티를 생성하고 S3 Upload Presigned URL을 받습니다. TEACHER 권한 필요.")
    @PostMapping
    @RequireAuth(roles = {UserRole.TEACHER})
    public VideoUploadResponse uploadVideo(
            @Parameter(hidden = true) @RequestAttribute("userId") Long userId,
            @Parameter(description = "강의 ID", example = "1") @PathVariable Long lectureId,
            @Parameter(description = "챕터 ID", example = "1") @PathVariable Long chapterId,
            @Parameter(description = "동영상 업로드 요청 정보") @Valid @RequestBody
                    VideoUploadRequest request) {

        return videoService.createVideoForUpload(userId, lectureId, chapterId, request);
    }

    @Operation(
            summary = "동영상 분할 완료 알림 (Lambda)",
            description = "Lambda에서 동영상 분할 완료 후 호출하여 Video 엔티티의 streamable 상태를 true로 변경합니다.")
    @PostMapping("/{videoId}/finalize")
    @RequireAuth(requireAuth = false) // Lambda에서 호출하므로 인증 불필요
    public ResponseEntity<Void> finalizeVideoUpload(
            @Parameter(description = "강의 ID", example = "1") @PathVariable Long lectureId,
            @Parameter(description = "챕터 ID", example = "1") @PathVariable Long chapterId,
            @Parameter(description = "동영상 ID", example = "1") @PathVariable Long videoId,
            @Parameter(description = "HLS 스트리밍 경로") @RequestParam(required = false)
                    String streamingPath,
            @Parameter(description = "썸네일 S3 키") @RequestParam(required = true)
                    String thumbnailKey) {

        videoService.finalizeVideoUpload(
                lectureId, chapterId, videoId, streamingPath, thumbnailKey);
        return ResponseEntity.noContent().build();
    }

    @Operation(
            summary = "동영상 스트리밍 요청 (강사, 학생)",
            description = "동영상을 스트리밍하기 위한 요청입니다. HLS 스트리밍 URL을 반환하고 Signed Cookie를 설정합니다.")
    @PostMapping("/{videoId}/stream")
    @RequireAuth(roles = {UserRole.STUDENT, UserRole.TEACHER})
    public VideoStreamResponse streamVideo(
            @Parameter(hidden = true) @RequestAttribute("userId") Long userId,
            @Parameter(description = "강의 ID", example = "1") @PathVariable Long lectureId,
            @Parameter(description = "챕터 ID", example = "1") @PathVariable Long chapterId,
            @Parameter(description = "동영상 ID", example = "1") @PathVariable Long videoId,
            HttpServletResponse response) {

        return videoService.getVideoStreamUrl(userId, lectureId, chapterId, videoId, response);
    }

    @Operation(
            summary = "동영상 스트리밍 쿠키 리프레시 요청 (강사, 학생)",
            description = "동영상을 스트리밍하는 도중 쿠키를 리프레시하는 요청입니다. 타이머로 자동 호출되어야 합니다.")
    @PostMapping("/{videoId}/refresh")
    @RequireAuth(roles = {UserRole.STUDENT, UserRole.TEACHER})
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public ResponseEntity<Void> refreshVideoSignedCookie(
            @Parameter(hidden = true) @RequestAttribute("userId") Long userId,
            @Parameter(description = "강의 ID", example = "1") @PathVariable Long lectureId,
            @Parameter(description = "챕터 ID", example = "1") @PathVariable Long chapterId,
            @Parameter(description = "동영상 ID", example = "1") @PathVariable Long videoId,
            HttpServletRequest request,
            HttpServletResponse response) {

        videoService.refreshVideoSignedCookie(lectureId, chapterId, videoId, request, response);

        return ResponseEntity.noContent().build();
    }
}
