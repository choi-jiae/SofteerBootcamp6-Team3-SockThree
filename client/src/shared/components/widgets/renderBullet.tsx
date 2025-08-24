export type Bullet = {
  id: number;
  text: string;
};

const renderBullets = (list: Bullet[]) => {
  return list.map((item) => {
    return (
      <li key={item.id} className="flex items-center gap-[.5rem]">
        <span className="h-[.375rem] w-[.375rem] rounded-full bg-main-500" />
        <span className="typo-body-6 line-clamp-1">{item.text}</span>
      </li>
    );
  });
};

export default renderBullets;
