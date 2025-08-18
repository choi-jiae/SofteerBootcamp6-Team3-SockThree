package com.seniclass.server.domain.category.service;

import com.seniclass.server.domain.category.dto.CategoryResponse;

public interface CategoryService {

    /** 카테고리 목록을 조회 */
    public CategoryResponse getCategories();
}
