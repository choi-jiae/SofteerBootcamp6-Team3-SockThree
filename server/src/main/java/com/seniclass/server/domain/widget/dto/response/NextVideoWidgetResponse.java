package com.seniclass.server.domain.widget.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "다음 비디오 위젯 응답")
public record NextVideoWidgetResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "다음 강좌 ID")
                Long nextVideoId,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "챕터 ID") Long chapterId,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "다음 강좌 제목")
                String nextVideoTitle,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "다음 강좌 설명")
                String nextVideoDescription,
        @Schema(
                        requiredMode = Schema.RequiredMode.NOT_REQUIRED,
                        description = "썸네일 이미지 URL",
                        example = "https://cdn.seniclass.com/thumbnails/video_1_thumbnail.jpg")
                String thumbnailUrl) {
    public static NextVideoWidgetResponse of(
            Long nextVideoId, Long chapterId, String nextVideoTitle, String nextVideoDescription) {
        return new NextVideoWidgetResponse(
                nextVideoId, chapterId, nextVideoTitle, nextVideoDescription, null);
    }

    public static NextVideoWidgetResponse of(
            Long nextVideoId,
            Long chapterId,
            String nextVideoTitle,
            String nextVideoDescription,
            String thumbnailUrl) {
        return new NextVideoWidgetResponse(
                nextVideoId, chapterId, nextVideoTitle, nextVideoDescription, thumbnailUrl);
    }
}
