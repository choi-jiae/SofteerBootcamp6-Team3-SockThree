import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useQuery } from "@tanstack/react-query";
import type { GetResponse } from "@/shared/utils/apiTypeMapper.ts";

const categoryApi = createApi("/categories");

// 카테고리 목록 조회
export const getCategories = () =>
  categoryApi.get<Components["schemas"]["CategoryResponse"]>("");

type CategoryResponse = GetResponse<"/categories">;
type Sub = CategoryResponse["categories"][string][number];

export interface CategoryOption {
  key: string;
  label: string;
}
export interface SubOption {
  id: number;
  label: string;
}

export type CategoriesResult = {
  categories: CategoryOption[];
  subCategories: Record<string, SubOption[]>;
  rawMap: CategoryResponse["categories"];
};

export const useCategories = () =>
  useQuery({
    queryKey: ["categories"],
    queryFn: getCategories, // 여기서 data만 반환됨
    select: (raw): CategoriesResult => {
      const map = raw.categories ?? {};

      const categories: CategoryOption[] = Object.keys(map).map((key) => ({
        key,
        label: key,
      }));

      const subCategories: Record<string, SubOption[]> = Object.fromEntries(
        Object.entries(map).map(([key, arr]) => [
          key,
          (arr ?? []).map((s: Sub) => ({ id: s.id, label: s.name })),
        ])
      );

      return { categories, subCategories, rawMap: map };
    },
  });
