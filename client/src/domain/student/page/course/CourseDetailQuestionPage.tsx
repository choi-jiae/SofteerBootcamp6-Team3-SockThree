import QuestionForm from "@/domain/student/page/course/QuestionForm.tsx";
import { useAuth } from "@/shared/hook/useAuth.tsx";
import QuestionList from "@/domain/student/page/course/QuestionList.tsx";

const CourseDetailQuestionPage = () => {
  const { userType } = useAuth();
  const title = userType === "student" ? "질문 등록하기" : "질문 확인하기";

  return (
    <>
      <h1 className="typo-title-5 mb-[1rem]">{title}</h1>
      {userType === "student" && <QuestionForm />}
      <QuestionList />
    </>
  );
};
export default CourseDetailQuestionPage;
