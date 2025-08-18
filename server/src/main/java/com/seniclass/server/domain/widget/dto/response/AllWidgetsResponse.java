package com.seniclass.server.domain.widget.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class AllWidgetsResponse {

    @JsonProperty("statistics")
    private WidgetWithSettingResponse<LectureStatisticsResponse> lectureStatistics;

    @JsonProperty("assignment")
    private WidgetWithSettingResponse<AssignmentWidgetResponse> assignmentWidget;

    @JsonProperty("review")
    private WidgetWithSettingResponse<ReviewWidgetResponse> reviewWidget;

    @JsonProperty("qna")
    private WidgetWithSettingResponse<QnaWidgetResponse> qnaWidget;

    @JsonProperty("teacher")
    private WidgetWithSettingResponse<TeacherWidgetResponse> teacherWidget;

    @JsonProperty("nextVideo")
    private WidgetWithSettingResponse<NextVideoWidgetResponse> nextVideoWidget;
}
