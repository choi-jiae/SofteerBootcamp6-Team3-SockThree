package com.seniclass.server.domain.category.service;

import com.seniclass.server.domain.category.domain.SubCategory;
import com.seniclass.server.domain.category.dto.CategoryResponse;
import com.seniclass.server.domain.category.repository.SubCategoryRepository;
import com.seniclass.server.domain.statistics.domain.SubCategoryAnalytics;
import com.seniclass.server.domain.statistics.repository.SubCategoryAnalyticsRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class CategoryServiceImpl implements CategoryService {

    private final SubCategoryRepository subCategoryRepository;
    private final SubCategoryAnalyticsRepository subCategoryAnalyticsRepository;

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getCategories() {
        List<SubCategory> subs = subCategoryRepository.findAllWithMainCategory();
        List<SubCategoryAnalytics> analytics = subCategoryAnalyticsRepository.findAll();

        Map<Long, SubCategoryAnalytics> analyticsMap =
                analytics.stream()
                        .collect(
                                Collectors.toMap(
                                        a -> a.getSubCategory().getId(), Function.identity()));

        Map<String, List<CategoryResponse.SubCategoryResponse>> grouped =
                subs.stream()
                        .collect(
                                Collectors.groupingBy(
                                        sc -> sc.getMainCategory().getName(),
                                        LinkedHashMap::new, // 조회 순서 유지
                                        Collectors.mapping(
                                                sc -> {
                                                    SubCategoryAnalytics subCategoryAnalytics =
                                                            analyticsMap.get(sc.getId());
                                                    Integer averageFee =
                                                            subCategoryAnalytics != null
                                                                    ? subCategoryAnalytics
                                                                            .getAverageFee()
                                                                    : 0;
                                                    Integer averageMaxStudent =
                                                            subCategoryAnalytics != null
                                                                    ? subCategoryAnalytics
                                                                            .getAverageMaxStudent()
                                                                    : 0;
                                                    return new CategoryResponse.SubCategoryResponse(
                                                            String.valueOf(sc.getId()),
                                                            sc.getName(),
                                                            averageFee,
                                                            averageMaxStudent);
                                                },
                                                Collectors.toList())));

        return new CategoryResponse(grouped);
    }
}
