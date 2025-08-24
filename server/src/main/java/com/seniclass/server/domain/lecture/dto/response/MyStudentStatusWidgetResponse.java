package com.seniclass.server.domain.lecture.dto.response;

import java.time.LocalDate;
import java.util.List;

public record MyStudentStatusWidgetResponse (
        Long lectureId,
        Integer cohort,
        Integer studentCount,
        List<RecentUploadedVideoResponse> videoList,
        List<UploadTimeResponse> uploadTimeList,
        LocalDate startDate,
        LocalDate endDate
){
    public record RecentUploadedVideoResponse(
            Long videoId,
            String videoName,
            LocalDate uploadedDate,
            LocalDate publicationDate,
            Boolean isPublicated
    ){}
}
