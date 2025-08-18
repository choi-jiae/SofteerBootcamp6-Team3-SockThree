package com.seniclass.server.domain.widget.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.seniclass.server.domain.lecture.dto.response.WidgetSettingResponse;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class WidgetWithSettingResponse<T> {

    @JsonProperty("data")
    @Schema(description = "위젯 데이터", requiredMode = Schema.RequiredMode.REQUIRED)
    private T data;

    @JsonProperty("setting")
    @Schema(description = "위젯 설정 정보", requiredMode = Schema.RequiredMode.REQUIRED)
    private WidgetSettingResponse setting;

    public static <T> WidgetWithSettingResponse<T> of(T data, WidgetSettingResponse setting) {
        return new WidgetWithSettingResponse<>(data, setting);
    }
}
