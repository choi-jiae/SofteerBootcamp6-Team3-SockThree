import { createApi } from "@/shared/api/core/createApi";
import type {
  GetResponse,
  PostResponse,
  PostRequest,
} from "@/shared/utils/apiTypeMapper.ts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { token } from "@/shared/api/core/token";

/* endpoint 정의 */
const authApi = createApi("/auth");

/* Auth 관련 타입 정의 - apiTypeMapper 사용 */
type StudentRegisterRequest = PostRequest<"/auth/register/student">;
type TeacherRegisterRequest = PostRequest<"/auth/register/teacher">;
type RegisterResponse = PostResponse<"/auth/register/student">;
type LoginRequest = PostRequest<"/auth/login">;
type LoginResponse = PostResponse<"/auth/login">;
type TokenResponse = PostResponse<"/auth/refresh">;

// 학생 회원가입
export const registerStudent = (data: StudentRegisterRequest) =>
  authApi.post<RegisterResponse, StudentRegisterRequest>(
    "/register/student",
    data
  );

// 강사 회원가입
export const registerTeacher = (data: TeacherRegisterRequest) =>
  authApi.post<RegisterResponse, TeacherRegisterRequest>(
    "/register/teacher",
    data
  );

// 로그인
export const login = (data: LoginRequest) =>
  authApi.post<LoginResponse, LoginRequest>("/login", data);

// 로그아웃
export const logout = () => authApi.post<void, void>("/logout");

// 토큰 갱신
export const refresh = () => authApi.post<TokenResponse, void>("/refresh");

// 토큰 검증
export const validate = () =>
  authApi.get<GetResponse<"/auth/validate">>("/validate");

// @TODO 쿼리키 규칙
// const authKeys = {
//   root: ["auth"] as const,
//   validate: () => [...authKeys.root, "validate"] as const,
//   token: () => [...authKeys.root, "token"] as const,
// };

export const useLogin = () => {
  const qc = useQueryClient();
  const navigate = useNavigate();

  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: login,
    onSuccess: (data) => {
      if (!data.accessToken)
        throw new Error("Access token is missing in login response");
      token.set(data.accessToken);
      qc.setQueryData(["token", "role"], data);
      qc.invalidateQueries({ queryKey: ["validate"] });

      // 홈페이지로 이동
      navigate("/");
    },
  });
};

export const useLogout = () => {
  const qc = useQueryClient();
  const navigate = useNavigate();

  return useMutation<void, Error, void>({
    mutationFn: logout,
    onSuccess: () => {
      token.clear();
      qc.removeQueries({ queryKey: ["token", "role"] });
      qc.removeQueries({ queryKey: ["validate"] });

      // 로그인 페이지로 이동
      navigate("/login");
    },
  });
};
