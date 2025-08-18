package com.seniclass.server.domain.widget.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class AllWidgetsResponse {

    @JsonProperty("statistics")
    @Schema(description = "강좌 통계 위젯 응답", requiredMode = Schema.RequiredMode.REQUIRED)
    private WidgetWithSettingResponse<LectureStatisticsResponse> lectureStatistics;

    @JsonProperty("assignment")
    @Schema(description = "과제 위젯 응답", requiredMode = Schema.RequiredMode.REQUIRED)
    private WidgetWithSettingResponse<AssignmentWidgetResponse> assignmentWidget;

    @JsonProperty("review")
    @Schema(description = "리뷰 위젯 응답", requiredMode = Schema.RequiredMode.REQUIRED)
    private WidgetWithSettingResponse<ReviewWidgetResponse> reviewWidget;

    @JsonProperty("qna")
    @Schema(description = "Q&A 위젯 응답", requiredMode = Schema.RequiredMode.REQUIRED)
    private WidgetWithSettingResponse<QnaWidgetResponse> qnaWidget;

    @JsonProperty("teacher")
    @Schema(description = "강사 위젯 응답", requiredMode = Schema.RequiredMode.REQUIRED)
    private WidgetWithSettingResponse<TeacherWidgetResponse> teacherWidget;

    @JsonProperty("nextVideo")
    @Schema(description = "다음 비디오 위젯 응답", requiredMode = Schema.RequiredMode.REQUIRED)
    private WidgetWithSettingResponse<NextVideoWidgetResponse> nextVideoWidget;
}
