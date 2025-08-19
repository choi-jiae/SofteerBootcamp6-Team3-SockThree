package com.seniclass.server.domain.widget.dto.response;

import com.seniclass.server.domain.lecture.dto.response.WidgetSettingResponse;
import io.swagger.v3.oas.annotations.media.Schema;

public record WidgetWithSettingResponse<T>(
        @Schema(description = "위젯 데이터", requiredMode = Schema.RequiredMode.REQUIRED) T data,
        @Schema(description = "위젯 설정 정보", requiredMode = Schema.RequiredMode.REQUIRED)
                WidgetSettingResponse setting) {
    public static <T> WidgetWithSettingResponse<T> of(T data, WidgetSettingResponse setting) {
        return new WidgetWithSettingResponse<>(data, setting);
    }
}
