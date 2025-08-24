package com.seniclass.server.domain.lecture.dto.request;

import com.seniclass.server.domain.lecture.enums.Level;
import com.seniclass.server.domain.lecture.enums.SortType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

@Schema(description = "강의 검색 요청")
public record LectureSearchRequest(
        @Schema(description = "검색 키워드", example = "컴퓨터 기초")
                @Size(max = 100, message = "검색 키워드는 100자를 초과할 수 없습니다")
                String query,
        @Schema(description = "메인 카테고리명", example = "컴퓨터활용") String category,
        @Schema(description = "서브 카테고리명 목록", example = "[\"요가\", \"필라테스\", \"실버에어로빅\"]")
                List<String> subCategories,
        @Schema(description = "강의 레벨 목록") List<Level> levels,
        @Schema(description = "시작일 (이후)") LocalDate startDateFrom,
        @Schema(description = "시작일 (이전)") LocalDate startDateTo,
        @Schema(description = "종료일 (이후)") LocalDate endDateFrom,
        @Schema(description = "종료일 (이전)") LocalDate endDateTo,
        @Schema(description = "최소 가격") @Min(value = 0, message = "가격은 0 이상이어야 합니다") Integer minFee,
        @Schema(description = "최대 가격") @Min(value = 0, message = "가격은 0 이상이어야 합니다") Integer maxFee,
        @Schema(description = "특정 카테고리 추천용 서브카테고리 ID") Long recommendCategoryId,
        @Schema(description = "정렬 기준") SortType sort,
        @Schema(description = "페이지 번호", example = "0")
                @Min(value = 0, message = "페이지 번호는 0 이상이어야 합니다")
                Integer page,
        @Schema(description = "페이지 크기", example = "20")
                @Min(value = 1, message = "페이지 크기는 1 이상이어야 합니다")
                Integer size) {
    public LectureSearchRequest {
        if (page == null) page = 0;
        if (size == null) size = 20;
        // 키워드 없으면 RELEVANCE를 POPULAR로 자동 변경
        if (sort == null) sort = SortType.POPULAR;
        if (sort == SortType.RELEVANCE && !hasKeyword()) {
            sort = SortType.POPULAR;
        }
    }

    public boolean hasKeyword() {
        return query != null && !query.trim().isEmpty();
    }

    public boolean hasCategoryFilter() {
        return category != null && !category.trim().isEmpty();
    }

    public boolean hasSubCategoriesFilter() {
        return subCategories != null
                && !subCategories.isEmpty()
                && subCategories.stream().anyMatch(sc -> sc != null && !sc.trim().isEmpty());
    }

    public boolean hasLevelsFilter() {
        return levels != null && !levels.isEmpty();
    }

    public boolean hasDateRangeFilter() {
        return startDateFrom != null
                || startDateTo != null
                || endDateFrom != null
                || endDateTo != null;
    }

    public boolean hasPriceRangeFilter() {
        return minFee != null || maxFee != null;
    }

    public boolean isRecommendedSearch() {
        return SortType.RECOMMENDED.equals(sort) && recommendCategoryId != null;
    }

    public int getAppliedFiltersCount() {
        int count = 0;
        if (hasKeyword()) count++;
        if (hasCategoryFilter()) count++;
        if (hasSubCategoriesFilter()) count++;
        if (hasLevelsFilter()) count++;
        if (hasDateRangeFilter()) count++;
        if (hasPriceRangeFilter()) count++;
        if (isRecommendedSearch()) count++;
        return count;
    }
}
