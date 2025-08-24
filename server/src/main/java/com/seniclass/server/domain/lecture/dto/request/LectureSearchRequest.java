package com.seniclass.server.domain.lecture.dto.request;

import com.seniclass.server.domain.lecture.enums.Level;
import com.seniclass.server.domain.lecture.enums.SortType;
import com.seniclass.server.domain.lecture.exception.errorcode.LectureErrorCode;
import com.seniclass.server.global.exception.CommonException;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Pageable;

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
        @Schema(description = "페이징 정보") Pageable pageable) {
    public LectureSearchRequest {
        // 키워드 없으면 RELEVANCE를 POPULAR로 자동 변경
        if (sort == null) sort = SortType.POPULAR;
        if (sort == SortType.RELEVANCE && !hasKeyword()) {
            sort = SortType.POPULAR;
        }

        // 날짜 범위 검증: startDateTo <= endDateFrom
        if (startDateTo != null && endDateFrom != null && startDateTo.isAfter(endDateFrom)) {
            throw new CommonException(LectureErrorCode.LECTURE_INVALID);
        }

        // 가격 범위 검증: minFee <= maxFee
        if (minFee != null && maxFee != null && minFee > maxFee) {
            throw new CommonException(LectureErrorCode.LECTURE_INVALID);
        }
    }

    public int page() {
        return pageable != null ? pageable.getPageNumber() : 0;
    }

    public int size() {
        return pageable != null ? pageable.getPageSize() : 20;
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
