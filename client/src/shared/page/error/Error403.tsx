const Error403 = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-[0.5rem]">
      <h1 className="text-[6rem] font-bold text-gray-600">403</h1>
      <h2 className="typo-body-4 text-gray-700">접근 권한이 없습니다</h2>
      <p className="mb-4 text-gray-500">해당 강의에 접근 권한이 없습니다.</p>
    </div>
  );
};

export default Error403;
