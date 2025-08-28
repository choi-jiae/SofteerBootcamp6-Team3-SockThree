package com.seniclass.server.domain.lecture.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "검색어 자동완성 응답")
public record AutocompleteResponse(
        @Schema(description = "자동완성 텍스트", example = "Spring Boot 입문") String text,
        @Schema(description = "인기도 점수 (높을수록 상위 노출)", example = "0.85") Double score) {}
