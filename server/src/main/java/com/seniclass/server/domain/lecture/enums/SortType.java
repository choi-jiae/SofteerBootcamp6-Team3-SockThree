package com.seniclass.server.domain.lecture.enums;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "강의 정렬 기준")
public enum SortType {
    @Schema(description = "관련도순 (키워드 검색시)")
    RELEVANCE,

    @Schema(description = "최신순")
    RECENT,

    @Schema(description = "인기순")
    POPULAR,

    @Schema(description = "가격 낮은순")
    PRICE_ASC,

    @Schema(description = "가격 높은순")
    PRICE_DESC,

    @Schema(description = "평점순")
    RATING,

    @Schema(description = "시작일순")
    START_DATE,

    @Schema(description = "추천순 (카테고리별)")
    RECOMMENDED
}
