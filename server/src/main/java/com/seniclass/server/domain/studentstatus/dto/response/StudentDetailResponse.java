package com.seniclass.server.domain.studentstatus.dto.response;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import com.seniclass.server.domain.student.enums.Gender;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import java.util.List;

@Schema(description = "강사용 수강생 상세 조회 응답")
public record StudentDetailResponse(
        @Schema(description = "프로필 정보", requiredMode = REQUIRED) ProfileInfo profile,
        @Schema(description = "진도율 상세 정보", requiredMode = REQUIRED) ProgressDetail progressDetail,
        @Schema(description = "과제 현황 정보", requiredMode = REQUIRED)
                AssignmentStatus assignmentStatus) {
    @Schema(description = "프로필 정보")
    public record ProfileInfo(
            @Schema(
                            description = "프로필 이미지 URL",
                            example = "https://example.com/profile.jpg",
                            requiredMode = REQUIRED)
                    String profileImageUrl,
            @Schema(description = "이름", example = "김시니어", requiredMode = REQUIRED) String name,
            @Schema(description = "성별", example = "MALE", requiredMode = REQUIRED) Gender gender,
            @Schema(description = "나이", example = "65", requiredMode = REQUIRED) Integer age,
            @Schema(description = "이메일", example = "kim@example.com", requiredMode = REQUIRED)
                    String email,
            @Schema(description = "관심사 목록", requiredMode = REQUIRED) List<String> interests) {}

    @Schema(description = "진도율 상세 정보")
    public record ProgressDetail(
            @Schema(description = "전체 진도율 (%)", example = "75.5", requiredMode = REQUIRED)
                    Double totalProgressRate,
            @Schema(description = "총 학습 시간 (초)", example = "3600", requiredMode = REQUIRED)
                    Long totalLearningTime,
            @Schema(description = "시청한 영상 개수", example = "12", requiredMode = REQUIRED)
                    Integer watchedVideoCount,
            @Schema(description = "최근 수강 강의 목록", requiredMode = REQUIRED)
                    List<RecentLecture> recentLectures) {}

    @Schema(description = "최근 수강 강의 정보")
    public record RecentLecture(
            @Schema(description = "강의명", example = "스마트폰 기초 활용법", requiredMode = REQUIRED)
                    String lectureName,
            @Schema(description = "마지막 수강 시간", requiredMode = REQUIRED) LocalDateTime lastWatchedAt,
            @Schema(description = "해당 강의 진도율 (%)", example = "60.0", requiredMode = REQUIRED)
                    Double progressRate) {}

    @Schema(description = "과제 현황 정보")
    public record AssignmentStatus(
            @Schema(description = "제출률 (%)", example = "80.0", requiredMode = REQUIRED)
                    Double submissionRate,
            @Schema(description = "제출 건수", example = "4", requiredMode = REQUIRED)
                    Integer submittedCount,
            @Schema(description = "전체 과제 수", example = "5", requiredMode = REQUIRED)
                    Integer totalCount,
            @Schema(description = "이번 주 제출 여부", example = "true", requiredMode = REQUIRED)
                    Boolean submittedThisWeek) {}
}
