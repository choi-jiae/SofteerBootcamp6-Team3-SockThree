const Fee = ({ fee }: { fee?: number }) => {
  const feeLabel = fee ? `${fee.toLocaleString()}원` : "무료";
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <div className="flex h-[1.2rem] w-[1.2rem] content-center items-center justify-center rounded-full bg-[#CFEFEF] p-[0.2rem] text-[0.7rem] text-white"></div>
        <span>수강료</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="typo-body-4 tracking-tight text-gray-800">
          {feeLabel}
        </span>
        <span className="text-sm text-gray-500">/ 시간</span>
      </div>
    </section>
  );
};

export default Fee;
