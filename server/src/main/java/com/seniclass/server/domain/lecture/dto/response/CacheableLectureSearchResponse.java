package com.seniclass.server.domain.lecture.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import java.util.List;
import lombok.Builder;

@Builder
@JsonTypeInfo(use = JsonTypeInfo.Id.CLASS, property = "@class")
public record CacheableLectureSearchResponse(
        @JsonProperty("content") List<LectureSimpleCardResponse> content,
        @JsonProperty("page") int page,
        @JsonProperty("size") int size,
        @JsonProperty("totalElements") long totalElements,
        @JsonProperty("totalPages") int totalPages,
        @JsonProperty("hasNext") boolean hasNext,
        @JsonProperty("hasPrevious") boolean hasPrevious) {

    public static CacheableLectureSearchResponse from(
            List<LectureSimpleCardResponse> content, int page, int size, long totalElements) {
        int totalPages = (int) Math.ceil((double) totalElements / size);

        boolean hasNext;
        boolean hasPrevious;
        if (totalPages == 0) {
            hasNext = false;
            hasPrevious = false;
        } else {
            hasNext = page < totalPages - 1;
            hasPrevious = page > 0;
        }

        return CacheableLectureSearchResponse.builder()
                .content(content)
                .page(page)
                .size(size)
                .totalElements(totalElements)
                .totalPages(totalPages)
                .hasNext(hasNext)
                .hasPrevious(hasPrevious)
                .build();
    }
}
