import LoginForm from "@/shared/components/login/LoginForm";
import LogoIcon from "@/assets/logo/logo.svg?react";
import { login } from "@/shared/api/auth";
import { token } from "@/shared/api/core/token";
import { useNavigate } from "react-router";
import { useState } from "react";

const LoginPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<"student" | "instructor" | null>(
    null
  );

  // 체험 계정으로 로그인
  const handleDemoLogin = async (userType: "student" | "instructor") => {
    setIsLoading(userType);

    try {
      const demoAccount = DEMO_ACCOUNTS[userType];
      const response = await login(demoAccount);

      if (response.accessToken) {
        token.set(response.accessToken);
        navigate("/");
      } else {
        throw new Error("Access token is missing");
      }
    } catch (error) {
      console.error(`${userType} 체험 계정 로그인 실패:`, error);
      alert(`체험 계정 로그인에 실패했습니다. 잠시 후 다시 시도해주세요.`);
    } finally {
      setIsLoading(null);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-bg p-6">
      <div className="flex w-full max-w-[40rem] flex-col gap-6 rounded-20 border border-gray-200 bg-white p-[3rem] shadow-main">
        <div className="flex items-end gap-[1rem]">
          <LogoIcon className="w-[150px]" />
          <span className="typo-label-3 mb-[2px] text-main-600 transition-colors hover:text-main-500">
            시니어를 위한 클래스, 시니클에 오신 것을 환영합니다!
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="typo-title-5 text-gray-900">로그인</h1>
          <p className="typo-label-2 text-gray-600">
            이메일과 비밀번호를 입력해주세요
          </p>
        </div>
        <LoginForm />
        <div className="typo-label-2 mt-[2rem] flex w-full justify-center text-gray-600">
          빠르게 시작하기
        </div>
        <div className="flex flex-1 gap-[1rem]">
          <button
            className="w-full cursor-pointer rounded-lg border border-main-500 py-[12px] text-main-600 transition-colors hover:bg-main-50 hover:text-main-700 focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => handleDemoLogin("student")}
            disabled={isLoading !== null}
          >
            {isLoading === "student" ? "로그인 중..." : "학생 계정 체험하기"}
          </button>
          <button
            className="w-full cursor-pointer rounded-lg border border-main-500 py-[12px] text-main-600 transition-colors hover:bg-main-50 hover:text-main-700 focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => handleDemoLogin("instructor")}
            disabled={isLoading !== null}
          >
            {isLoading === "instructor" ? "로그인 중..." : "강사 계정 체험하기"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

const DEMO_ACCOUNTS = {
  student: {
    email: "demo.student@sockthree.com",
    password: "demo123!",
  },
  instructor: {
    email: "demo.instructor@sockthree.com",
    password: "demo123!",
  },
} as const;
