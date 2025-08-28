package com.seniclass.server.domain.lecture.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

public record VideoStreamResponse(
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "m3u8 링크",
                        example =
                                "cdn.seniclass.com/lectures/{lecture_id}/chapters/{chapter_id}/video/{video_id}/hls/master.m3u8")
                String streamUrl,
        @Schema(
                        requiredMode = Schema.RequiredMode.NOT_REQUIRED,
                        description = "썸네일 이미지 URL",
                        example = "https://cdn.seniclass.com/thumbnails/video_1_thumbnail.jpg")
                String thumbnailUrl) {}
