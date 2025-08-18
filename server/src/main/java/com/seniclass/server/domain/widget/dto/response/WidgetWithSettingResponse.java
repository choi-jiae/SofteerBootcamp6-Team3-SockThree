package com.seniclass.server.domain.widget.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.seniclass.server.domain.lecture.dto.response.WidgetSettingResponse;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class WidgetWithSettingResponse<T> {

    @JsonProperty("data")
    private T data;

    @JsonProperty("setting")
    private WidgetSettingResponse setting;

    public static <T> WidgetWithSettingResponse<T> of(T data, WidgetSettingResponse setting) {
        return new WidgetWithSettingResponse<>(data, setting);
    }
}
