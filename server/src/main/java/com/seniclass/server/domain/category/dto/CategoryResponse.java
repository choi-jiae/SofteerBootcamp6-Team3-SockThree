package com.seniclass.server.domain.category.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import java.util.Map;

@Schema(description = "카테고리 응답")
public record CategoryResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "카테고리 목록")
                Map<String, List<SubCategoryResponse>> categories) {
    @Schema(description = "서브 카테고리 응답")
    public record SubCategoryResponse(
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "서브 카테고리 ID",
                            example = "1")
                    String id,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "서브 카테고리명",
                            example = "Java")
                    String name,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "평균 수강료",
                            example = "550000")
                    Integer averageFee,
            @Schema(
                            requiredMode = Schema.RequiredMode.REQUIRED,
                            description = "평균 최대 수강생 수",
                            example = "50")
                    Integer averageMaxStudent) {}
}
