import StarIcon from "@/assets/icons/default/yellow-star.svg?react";
import { getLevelValue } from "@/shared/utils/mapperEnum";

type Level =
  | "BEGINNER"
  | "NOVICE"
  | "INTERMEDIATE"
  | "ADVANCED"
  | "EXPERT"
  | undefined;

const Level = ({ level }: { level: Level }) => {
  const levelLabel = getLevelValue(level);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <StarIcon className="w-[1.1rem] text-[#CFEFEF]" />
        <span>난이도</span>
      </div>
      <p className="typo-body-4 tracking-tight text-gray-800">
        {levelLabel.title}
      </p>
    </section>
  );
};

export default Level;
