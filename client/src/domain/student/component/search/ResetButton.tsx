import RefreshIcon from "@/assets/icons/default/refresh.svg?react";

interface ResetButtonProps {
  onClick?: () => void;
}

const ResetButton = ({ onClick }: ResetButtonProps) => {
  return (
    <button
      onClick={onClick}
      className="flex cursor-pointer items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-2 text-sm font-normal text-gray-600 transition-all duration-100 hover:bg-gray-50"
    >
      <RefreshIcon className="h-[1.4rem] w-[1.4rem] text-gray-500" />
      초기화
    </button>
  );
};

export default ResetButton;
