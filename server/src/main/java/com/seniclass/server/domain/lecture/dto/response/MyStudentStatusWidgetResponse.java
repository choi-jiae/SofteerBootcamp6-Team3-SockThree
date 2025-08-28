package com.seniclass.server.domain.lecture.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;
import java.util.List;

@Schema(description = "내 수강생 현황 위젯 응답")
public record MyStudentStatusWidgetResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의 ID", example = "1")
                Long lectureId,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "기수", example = "3")
                Integer cohort,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "수강생 수", example = "42")
                Integer studentCount,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "최근 업로드된 동영상 목록")
                List<RecentUploadedVideoResponse> videoList,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "업로드 시간 목록")
                List<UploadTimeResponse> uploadTimeList,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "시작일",
                        example = "2025-08-01")
                LocalDate startDate,
        @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "종료일",
                        example = "2025-10-31")
                LocalDate endDate) {
    @Schema(description = "최근 업로드된 동영상 응답")
    public record RecentUploadedVideoResponse(
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "동영상 ID",
                            example = "101")
                    Long videoId,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "동영상 이름",
                            example = "1주차 강의")
                    String videoName,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "업로드일",
                            example = "2025-08-05")
                    LocalDate uploadedDate,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "공개일",
                            example = "2025-08-06")
                    LocalDate publicationDate,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "공개 여부",
                            example = "true")
                    Boolean isPublicated) {}
}
