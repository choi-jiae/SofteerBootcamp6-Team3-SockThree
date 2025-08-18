export type Bullet = {
  id: number;
  text: string;
};

const renderBullets = (
  list: Bullet[],
  handleBulletClick?: (id: number) => void
) => {
  return list.map((item) => {
    const isClickable = !!handleBulletClick;
    return (
      <li
        key={item.id}
        className={`flex items-center gap-[.5rem] ${
          isClickable ? "group hover:cursor-pointer" : ""
        }`}
        onClick={() => isClickable && handleBulletClick?.(item.id)}
      >
        <span className="h-[.375rem] w-[.375rem] rounded-full bg-main-500" />
        <span
          className={`typo-body-6 ${
            isClickable ? "group-hover:underline" : ""
          }`}
        >
          {item.text}
        </span>
      </li>
    );
  });
};

export default renderBullets;
