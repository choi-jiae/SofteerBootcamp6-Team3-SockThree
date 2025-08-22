import QuestionForm from "@/domain/student/page/course/QuestionForm.tsx";
import { useAuth } from "@/shared/hook/useAuth.tsx";
import QuestionList from "@/domain/student/page/course/QuestionList.tsx";

const CourseDetailQuestionPage = () => {
  const { userType } = useAuth();
  return (
    <>
      {userType === "student" && (
        <>
          <h1 className="typo-title-5 mb-[1rem]">질문 등록하기</h1>
          <QuestionForm />
        </>
      )}
      <QuestionList />
    </>
  );
};
export default CourseDetailQuestionPage;
