interface PagenationProps {
  pageSize: number; // 한 페이지에 표시할 항목 수
  currentPage: number; // 현재 페이지 (0부터 시작)
  handlePageChange: (page: number) => void; // 페이지 변경 핸들
  totalPages: number; // 전체 페이지 수
  totalElements: number; // 전체 항목 수
}

const Pagenation = ({
  pageSize,
  currentPage,
  handlePageChange,
  totalPages,
  totalElements,
}: PagenationProps) => {
  return (
    <div className="flex items-center justify-between pt-4">
      {/* 페이지 정보 */}
      <div className="typo-label-2 text-gray-500">
        총 {totalElements}개 중 {currentPage * pageSize + 1}-
        {Math.min((currentPage + 1) * pageSize, totalElements)}개 표시
      </div>

      {/* 페이지 버튼들 */}
      <div className="flex items-center gap-2">
        {/* 이전 페이지 버튼 */}
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 0}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 text-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          이전
        </button>

        {/* 페이지 번호 버튼들 */}
        {Array.from({ length: totalPages }, (_, index) => {
          // 현재 페이지 주변 3개 페이지만 표시
          const showPage =
            Math.abs(index - currentPage) <= 2 ||
            index === 0 ||
            index === totalPages - 1;

          if (!showPage && Math.abs(index - currentPage) === 3) {
            return (
              <span
                key={`ellipsis-${index}`}
                className="typo-label-2 px-2 text-gray-400"
              >
                ...
              </span>
            );
          }

          if (!showPage) return null;

          return (
            <button
              key={index}
              onClick={() => handlePageChange(index)}
              className={`typo-label-2 flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                currentPage === index
                  ? "bg-main-600 text-white"
                  : "border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {index + 1}
            </button>
          );
        })}

        {/* 다음 페이지 버튼 */}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage >= totalPages - 1}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 text-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          다음
        </button>
      </div>
    </div>
  );
};

export default Pagenation;