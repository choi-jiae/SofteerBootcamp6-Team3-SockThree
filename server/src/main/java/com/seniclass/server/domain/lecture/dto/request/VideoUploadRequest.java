package com.seniclass.server.domain.lecture.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@Schema(description = "동영상 업로드 요청")
public record VideoUploadRequest(
        @Schema(description = "동영상 제목", example = "React 기초 강의 1편")
                @NotBlank(message = "동영상 제목은 필수입니다.")
                String title,
        @Schema(
                        description = "동영상 설명",
                        example =
                                "이 강의는 React 기초를 다룹니다. HTML 과 CSS를 알고 있는 분들을 위한 강의입니다. 저는 프론트엔드 기초 지식이 없기 때문에 사실 처음부터 다들어야 할 것 같습니다. 그럼에도 불구하고 React를 배우고 싶다면 이 강의를 추천합니다.")
                @NotBlank(message = "동영상 설명은 필수입니다.")
                String description,
        @Schema(description = "동영상 길이 (초 단위)", example = "1800")
                @NotNull(message = "동영상 길이는 필수입니다.")
                @Positive(message = "동영상 길이는 0보다 커야 합니다.")
                Long duration) {}
