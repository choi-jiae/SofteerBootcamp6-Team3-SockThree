import Modal from "@/shared/components/Modal";
import Chips from "@/shared/components/Chips";
import { useEffect, useState } from "react";
import type { FilterState } from "@/domain/student/page/search/SearchResultPage.tsx";
import {
  type CategoryOption,
  type SubOption,
  useCategories,
} from "@/shared/api/category.ts";

interface FilterModalProps {
  modalRef: React.RefObject<HTMLDialogElement | null>;
  closeModal: () => void;
  filterState: FilterState;
  onFilterChange: (filter: FilterState) => void;
  onApply?: () => void;
}

const FilterModal = ({
  modalRef,
  closeModal,
  filterState,
  onFilterChange,
  onApply,
}: FilterModalProps) => {
  const { data: categoryInfo } = useCategories();

  const [localFilter, setLocalFilter] = useState<FilterState>({
    category: filterState.category || "",
    subCategories: filterState.subCategories,
  });

  useEffect(() => {
    setLocalFilter({
      category: filterState.category || "",
      subCategories: filterState.subCategories,
    });
  }, [filterState]);

  const handleCategoryClick = (category: string) => {
    const newCategory = localFilter.category === category ? "" : category;
    setLocalFilter({
      category: newCategory,
      subCategories:
        newCategory !== localFilter.category ? [] : localFilter.subCategories,
    });
  };

  const handleSubcategoryClick = (subCategory: string) => {
    const isSelected = localFilter.subCategories.includes(subCategory);
    const newSubcategories = isSelected
      ? localFilter.subCategories.filter((sub) => sub !== subCategory)
      : [...localFilter.subCategories, subCategory];

    setLocalFilter({
      ...localFilter,
      subCategories: newSubcategories,
    });
  };

  const handleApply = () => {
    console.log(localFilter.subCategories);

    onFilterChange({
      ...filterState,
      category: localFilter.category || undefined,
      subCategories: localFilter.subCategories,
    });
    onApply?.();
    closeModal();
  };

  const handleCancel = () => {
    setLocalFilter({
      category: filterState.category || "",
      subCategories: filterState.subCategories,
    });
    closeModal();
  };

  return (
    <Modal ref={modalRef}>
      <div className="flex min-h-[30rem] min-w-[40rem] flex-col justify-between bg-gray-100 p-[3rem]">
        <div className="flex flex-col gap-[1rem]">
          <label className="typo-body-2">대분류</label>
          <div className="flex flex-wrap gap-2">
            {categoryInfo?.categories.map((category: CategoryOption) => (
              <Chips
                key={category.key}
                type="field"
                title={category.label}
                selected={localFilter.category === category.label}
                onClick={() => handleCategoryClick(category.label)}
              />
            ))}
          </div>
          {localFilter.category && (
            <>
              <label className="typo-body-2">소분류</label>
              <div className="flex flex-wrap gap-2">
                {categoryInfo?.subCategories[localFilter.category]?.map(
                  (sub: SubOption) => (
                    <Chips
                      key={sub.label}
                      type="field"
                      title={sub.label}
                      selected={localFilter.subCategories.includes(sub.label)}
                      onClick={() => handleSubcategoryClick(sub.label)}
                    />
                  )
                )}
              </div>
            </>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <button
            className="cursor-pointer rounded-md bg-gray-200 px-[1rem] py-[0.6rem] text-gray-600 shadow-gray-200"
            onClick={handleCancel}
          >
            취소
          </button>
          <button
            className="cursor-pointer rounded-md bg-main-500 px-[1rem] py-[0.6rem] text-white shadow-gray-200"
            onClick={handleApply}
          >
            적용
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default FilterModal;
