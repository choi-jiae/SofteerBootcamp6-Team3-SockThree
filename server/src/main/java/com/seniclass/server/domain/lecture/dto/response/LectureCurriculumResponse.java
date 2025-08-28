package com.seniclass.server.domain.lecture.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;
import java.util.List;

@Schema(description = "강의 커리큘럼 응답")
public record LectureCurriculumResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의 ID", example = "1")
                Long lectureId,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "강의 총 수", example = "6")
                Long lectureVideoCount,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "챕터 목록")
                List<ChapterCurriculumResponse> chapters) {

    @Schema(description = "챕터 커리큘럼 응답")
    public record ChapterCurriculumResponse(
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "챕터 ID",
                            example = "1")
                    Long chapterId,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "챕터명",
                            example = "챕터 1")
                    String chapterName,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "총 강의 수",
                            example = "2")
                    Integer chapterVideoCount,
            @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "비디오 목록")
                    List<VideoCurriculumResponse> videos) {
        public static ChapterCurriculumResponse from(
                Long chapterId,
                String chapterName,
                Integer chapterVideoCount,
                List<VideoCurriculumResponse> videos) {
            return new ChapterCurriculumResponse(chapterId, chapterName, chapterVideoCount, videos);
        }
    }

    @Schema(description = "비디오 커리큘럼 응답")
    public record VideoCurriculumResponse(
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "비디오 ID",
                            example = "1")
                    Long videoId,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "비디오명",
                            example = "비디오 1")
                    String videoName,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "비디오 설명",
                            example = "이번 강좌는 리눅스 강좌입니다.")
                    String videoDescription,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "비디오 길이(초)",
                            example = "300")
                    Long videoDuration,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "비디오 업데이트 날짜",
                            example = "2025-08-18")
                    LocalDate videoUpdateDate,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "비디오 공개 날짜",
                            example = "2025-08-21")
                    LocalDate videoPublicationDate,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "스트리밍 처리 여부 ( HLS 스트리밍 처리 여부 )",
                            example = "true")
                    Boolean streamable,
            @Schema(
                            requiredMode = Schema.RequiredMode.NOT_REQUIRED,
                            description = "강의가 공개되었는지 여부 ( 강좌 공개일자가 지나서 스트리밍이 가능한지 여부 )",
                            example = "false")
                    Boolean isVideoOpened,
            @Schema(
                            requiredMode = Schema.RequiredMode.NOT_REQUIRED,
                            description = "썸네일 이미지 URL",
                            example = "https://cdn.seniclass.com/thumbnails/video_1_thumbnail.jpg")
                    String thumbnailUrl) {

        public static VideoCurriculumResponse from(
                Long videoId,
                String videoName,
                String videoDescription,
                Long videoDuration,
                LocalDate videoUpdateDate,
                LocalDate videoPublicationDate,
                Boolean streamable,
                Boolean isVideoOpened,
                String thumbnailUrl) {
            return new VideoCurriculumResponse(
                    videoId,
                    videoName,
                    videoDescription,
                    videoDuration,
                    videoUpdateDate,
                    videoPublicationDate,
                    streamable,
                    isVideoOpened,
                    thumbnailUrl);
        }
    }

    public static LectureCurriculumResponse from(
            Long lectureId, Long lectureVideoCount, List<ChapterCurriculumResponse> chapters) {
        return new LectureCurriculumResponse(lectureId, lectureVideoCount, chapters);
    }
}
