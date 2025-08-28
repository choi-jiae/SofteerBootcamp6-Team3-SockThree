package com.seniclass.server.domain.lecture.enums;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "강의 정렬 기준")
public enum SortType {
    @Schema(description = "연관도순 (키워드 검색시)")
    RELEVANCE,

    @Schema(description = "최신 등록순")
    RECENT,

    @Schema(description = "인기순")
    POPULAR,

    @Schema(description = "수강료 낮은순")
    PRICE_ASC,

    @Schema(description = "수강료 높은순")
    PRICE_DESC,

    @Schema(description = "평점 높은순")
    RATING,

    @Schema(description = "개강일 빠른순")
    START_DATE,

    @Schema(description = "카테고리별 추천순")
    RECOMMENDED
}
