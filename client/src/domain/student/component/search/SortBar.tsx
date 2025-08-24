import Select from "@/shared/components/Select";

interface SortBarProps {
  value?: string;
  onSortChange: (value: string) => void;
}

const SortBar = ({ value, onSortChange }: SortBarProps) => {
  return (
    <>
      <Select
        placeholder="정렬 방식"
        className="flex cursor-pointer items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-2 text-sm font-normal text-gray-600 transition-all duration-100 hover:bg-gray-50"
        value={value}
        options={[
          { value: "RELEVANCE", label: "관련도순" },
          { value: "RECENT", label: "최신순" },
          { value: "POPULAR", label: "인기순" },
          { value: "PRICE_ASC", label: "가격 낮은 순" },
          { value: "PRICE_DESC", label: "가격 높은 순" },
          { value: "RATING", label: "평점순" },
          { value: "START_DATE", label: "시작일순" },
        ]}
        onValueChange={onSortChange}
      />
    </>
  );
};

export default SortBar;
