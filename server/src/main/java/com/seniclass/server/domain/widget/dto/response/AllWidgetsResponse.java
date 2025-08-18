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
    private LectureStatisticsResponse lectureStatistics;

    @JsonProperty("assignment")
    private AssignmentWidgetResponse assignmentWidget;

    @JsonProperty("review")
    private ReviewWidgetResponse reviewWidget;

    @JsonProperty("qna")
    private QnaWidgetResponse qnaWidget;

    @JsonProperty("teacher")
    private TeacherWidgetResponse teacherWidget;

    @JsonProperty("nextVideo")
    private NextVideoWidgetResponse nextVideoWidget;
}
