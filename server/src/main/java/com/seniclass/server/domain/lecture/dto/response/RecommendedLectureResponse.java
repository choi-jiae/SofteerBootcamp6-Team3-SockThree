package com.seniclass.server.domain.lecture.dto.response;

import com.seniclass.server.domain.lecture.domain.Lecture;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import lombok.Builder;

@Builder
@Schema(description = "추천 강좌 응답")
public record RecommendedLectureResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의 ID") Long lectureId,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의명") String name,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강사명")
                String teacherName,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강사 Id") Long teacherId,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "업로드 요일")
                List<DayOfWeek> uploadDayOfWeekList,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "현재 수강 인원")
                Integer currentEnrollmentStudentCount,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "최대 수강 인원")
                Integer maxStudentCount,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강좌 시작 일자")
                LocalDate lectureStartDate) {

    public static RecommendedLectureResponse of(
            Lecture lecture,
            List<DayOfWeek> uploadDayOfWeekList,
            Integer currentEnrollmentStudentCount) {
        return RecommendedLectureResponse.builder()
                .lectureId(lecture.getId())
                .name(lecture.getName())
                .teacherName(lecture.getTeacher().getName())
                .teacherId(lecture.getTeacher().getId())
                .uploadDayOfWeekList(uploadDayOfWeekList)
                .currentEnrollmentStudentCount(currentEnrollmentStudentCount)
                .maxStudentCount(lecture.getMaxStudent())
                .lectureStartDate(lecture.getStartDate())
                .build();
    }
}
