package com.seniclass.server.domain.lecture.dto.response;

import java.util.List;
import lombok.Builder;

@Builder
public record CacheableLectureSearchResponse(
        List<LectureSimpleCardResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean hasNext,
        boolean hasPrevious) {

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
