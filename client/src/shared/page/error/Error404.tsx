const Error404 = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-[6rem] font-bold text-gray-600 drop-shadow-lg">
        404
      </h1>
      <h2 className="text-2xl font-semibold text-gray-700">
        페이지를 찾을 수 없습니다
      </h2>
      <p className="mb-4 text-gray-500">
        요청하신 페이지가 존재하지 않거나 이동되었어요.
      </p>
    </div>
  );
};

export default Error404;
