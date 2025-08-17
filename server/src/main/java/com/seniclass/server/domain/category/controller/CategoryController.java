package com.seniclass.server.domain.category.controller;

import com.seniclass.server.domain.auth.domain.RequireAuth;
import com.seniclass.server.domain.auth.enums.UserRole;
import com.seniclass.server.domain.category.dto.CategoryResponse;
import com.seniclass.server.domain.category.service.CategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Category", description = "카테고리 API")
@RestController
@RequestMapping("/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService CategoryService;

    @Operation(summary = "카테고리 목록 (학생, 강사)", description = "메인 카테고리와 그에 해당하는 서브카테고리 정보를 받습니다.")
    @GetMapping
    @RequireAuth(roles = {UserRole.TEACHER, UserRole.STUDENT})
    public CategoryResponse getCategories() {
        return CategoryService.getCategories();
    }
}
