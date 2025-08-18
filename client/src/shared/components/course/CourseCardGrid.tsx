import type { ReactNode } from "react";

interface CourseCardGridProps<T> {
  data: T[];
  renderCard: (item: T) => ReactNode;
  className?: string;
  emptyMessage?: string;
  keyExtractor?: (item: T) => string | number;
}

/** * CourseCardGrid 컴포넌트는 주어진 데이터를 기반으로 카드 형태로 표시합니다.
 * @param data - 카드들로 표시할 데이터 배열
 * @param renderCard - 각 아이템을 카드 형태로 렌더링하는 함수
 * @param emptyMessage - 데이터가 없을 때 표시할 메시지
 */
const CourseCardGrid = <T,>({
  data,
  renderCard,
  emptyMessage = "표시할 항목이 없습니다.",
}: CourseCardGridProps<T>) => {
  // 빈 데이터 처리
  if (!data || data.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p className="text-center text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={"grid grid-cols-3 gap-[2.125rem]"}>
      {data.map((item) => {
        return renderCard(item);
      })}
    </div>
  );
};

export default CourseCardGrid;
