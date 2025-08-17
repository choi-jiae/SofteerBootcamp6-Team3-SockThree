package com.seniclass.server.domain.category.service;

import com.seniclass.server.domain.category.domain.SubCategory;
import com.seniclass.server.domain.category.dto.CategoryResponse;
import com.seniclass.server.domain.category.repository.SubCategoryRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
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

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getCategories() {
        List<SubCategory> subs = subCategoryRepository.findAllWithMainCategory();

        Map<String, List<CategoryResponse.SubCategoryResponse>> grouped =
                subs.stream()
                        .collect(
                                Collectors.groupingBy(
                                        sc -> sc.getMainCategory().getName(),
                                        LinkedHashMap::new, // 조회 순서 유지
                                        Collectors.mapping(
                                                sc ->
                                                        new CategoryResponse.SubCategoryResponse(
                                                                String.valueOf(sc.getId()), // id를
                                                                // String으로 변환
                                                                sc.getName()),
                                                Collectors.toList())));

        return new CategoryResponse(grouped);
    }
}
