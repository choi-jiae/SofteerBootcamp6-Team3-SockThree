package com.seniclass.server.domain.widget.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "다음 비디오 위젯 응답")
public record NextVideoWidgetResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "다음 강좌 ID")
                Long nextVideoId,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "다음 강좌 제목")
                String nextVideoTitle,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "다음 강좌 설명")
                String nextVideoDescription) {
    public static NextVideoWidgetResponse of(
            Long nextVideoId, String nextVideoTitle, String nextVideoDescription) {
        return new NextVideoWidgetResponse(nextVideoId, nextVideoTitle, nextVideoDescription);
    }
}
