package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.lecture.dto.request.VideoUploadRequest;
import com.seniclass.server.domain.lecture.dto.response.VideoStreamResponse;
import com.seniclass.server.domain.lecture.dto.response.VideoUploadResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public interface VideoService {

    VideoUploadResponse createVideoForUpload(
            Long userId, Long lectureId, Long chapterId, VideoUploadRequest request);

    void finalizeVideoUpload(
            Long lectureId,
            Long chapterId,
            Long videoId,
            String streamingPath,
            String thumbnailKey);

    VideoStreamResponse getVideoStreamUrl(
            Long userId,
            Long lectureId,
            Long chapterId,
            Long videoId,
            HttpServletResponse response);

    void refreshVideoSignedCookie(
            Long lectureId,
            Long chapterId,
            Long videoId,
            HttpServletRequest request,
            HttpServletResponse response);
}
