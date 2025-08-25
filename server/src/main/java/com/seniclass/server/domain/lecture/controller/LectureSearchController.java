package com.seniclass.server.domain.lecture.controller;

import com.seniclass.server.domain.auth.domain.RequireAuth;
import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.lecture.dto.request.LectureSearchRequest;
import com.seniclass.server.domain.lecture.dto.response.AutocompleteResponse;
import com.seniclass.server.domain.lecture.dto.response.LectureSimpleCardResponse;
import com.seniclass.server.domain.lecture.enums.Level;
import com.seniclass.server.domain.lecture.enums.SortType;
import com.seniclass.server.domain.lecture.service.LectureSearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Lecture Search", description = "강의 검색 API")
@RestController
@RequestMapping("/lectures")
@RequiredArgsConstructor
public class LectureSearchController {

    private final LectureSearchService lectureSearchService;

    @Operation(
            summary = "통합 강의 검색",
            description =
                    """
                    키워드, 필터, 정렬 조건을 사용한 고성능 강의 검색

                    카테고리 필터링:
                    - category: 메인 카테고리명 (예: "운동")
                    - subCategories: 서브 카테고리명 목록 (예: ["요가", "필라테스", "실버에어로빅"])
                    - category만 있으면 해당 메인 카테고리의 모든 강좌
                    - subCategories 있으면 특정 서브 카테고리들만

                    정렬 옵션:
                    - RELEVANCE: 관련도순 (키워드 필요, 없으면 자동으로 POPULAR)
                    - RECENT: 최신순
                    - POPULAR: 인기순 (기본값)
                    - PRICE_ASC: 가격낮은순
                    - PRICE_DESC: 가격높은순
                    - RATING: 평점순
                    - START_DATE: 시작일순
                    - RECOMMENDED: 추천순 (recommendCategoryId 필요)
                    """)
    @GetMapping("/search")
    @RequireAuth(roles = {UserRole.STUDENT, UserRole.TEACHER})
    public Page<LectureSimpleCardResponse> searchLectures(
            @Parameter(description = "검색 키워드") @RequestParam(required = false) String query,
            @Parameter(description = "메인 카테고리명", example = "운동") @RequestParam(required = false)
                    String category,
            @Parameter(description = "서브 카테고리명 목록", example = "[\"요가\", \"필라테스\"]")
                    @RequestParam(required = false)
                    List<String> subCategories,
            @Parameter(description = "강의 레벨 목록") @RequestParam(required = false) List<Level> levels,
            @Parameter(description = "시작일 (이후)")
                    @RequestParam(required = false)
                    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
                    LocalDate startDateFrom,
            @Parameter(description = "시작일 (이전)")
                    @RequestParam(required = false)
                    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
                    LocalDate startDateTo,
            @Parameter(description = "종료일 (이후)")
                    @RequestParam(required = false)
                    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
                    LocalDate endDateFrom,
            @Parameter(description = "종료일 (이전)")
                    @RequestParam(required = false)
                    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
                    LocalDate endDateTo,
            @Parameter(description = "최소 가격") @RequestParam(required = false) Integer minFee,
            @Parameter(description = "최대 가격") @RequestParam(required = false) Integer maxFee,
            @Parameter(description = "추천용 카테고리 ID (sort=RECOMMENDED일 때 사용)")
                    @RequestParam(required = false)
                    Long recommendCategoryId,
            @Parameter(description = "정렬 기준", example = "POPULAR")
                    @RequestParam(defaultValue = "POPULAR")
                    SortType sort,
            @PageableDefault(size = 20) Pageable pageable) {

        LectureSearchRequest request =
                new LectureSearchRequest(
                        query,
                        category,
                        subCategories,
                        levels,
                        startDateFrom,
                        startDateTo,
                        endDateFrom,
                        endDateTo,
                        minFee,
                        maxFee,
                        recommendCategoryId,
                        sort,
                        pageable);

        return lectureSearchService.searchLectures(request);
    }

    @Operation(
            summary = "검색어 자동완성 (FULLTEXT)",
            description =
                    "입력한 검색어에 대한 자동완성 결과를 반환합니다. 강의명, 강의 설명, 지시사항을 대상으로 FULLTEXT 검색하며 관련도 + 인기도 순으로 정렬됩니다.")
    @GetMapping("/autocomplete")
    public List<AutocompleteResponse> getAutocomplete(
            @Parameter(description = "검색 키워드", example = "Spring") @RequestParam String query,
            @Parameter(description = "최대 결과 수 (1-20)", example = "10")
                    @RequestParam(defaultValue = "10")
                    Integer limit) {
        return lectureSearchService.getAutocompleteResults(query, limit);
    }
}
