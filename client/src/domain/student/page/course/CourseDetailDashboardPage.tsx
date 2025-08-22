import StudentStatsWidget from "@/shared/components/widgets/StudentStatsWidget";
import InstructorInfoWidget from "@/shared/components/widgets/InstructorInfoWidget";
import { useLectureWidgets } from "@/shared/hook/api/useLectureWidgets";
import { useParams } from "react-router";
import type {
  TeacherWidgetResponse,
  LectureStatisticsResponse,
} from "@/shared/api/lectures";
import ReviewWidgets from "@/shared/components/widgets/ReviewWidget";
import QuestionWidget from "@/shared/components/widgets/QuestionWidget";

const CourseDetailDashboardPage = () => {
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const { statistics, teacher, review } = useLectureWidgets(Number(lectureId));

  // 서버 데이터가 없으면 목데이터 사용
  const instructorData = teacher.data || mockInstructorData;
  const statisticsData = statistics.data || mockStatisticsData;
  const reviewData = review.data || mockReviewData;

  return (
    <div className="flex w-full flex-col gap-[1rem]">
      <QuestionWidget size="large" />
      <QuestionWidget size="small" />
      <div className="flex flex-row gap-[1rem]">
        <ReviewWidgets size="large" topReviews={reviewData.topReviews} />
        <ReviewWidgets size="small" topReviews={reviewData.topReviews} />
      </div>
      <div className="flex flex-row gap-[1rem]">
        <StudentStatsWidget
          size="large"
          videoStatistics={statisticsData.videoStatistics}
          assignmentStatistics={statisticsData.assignmentStatistics}
          ageGroupStatistics={statisticsData.ageGroupStatistics}
        />
        <StudentStatsWidget
          size="small"
          videoStatistics={statisticsData.videoStatistics}
          assignmentStatistics={statisticsData.assignmentStatistics}
          ageGroupStatistics={statisticsData.ageGroupStatistics}
        />
      </div>
      <div className="flex flex-row gap-[1rem]">
        <InstructorInfoWidget size="large" instructorInfo={instructorData} />
        <InstructorInfoWidget size="small" instructorInfo={instructorData} />
      </div>
    </div>
  );
};

export default CourseDetailDashboardPage;

// 목데이터 - 강사 정보
const mockInstructorData: TeacherWidgetResponse = {
  profileImageUrl:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
  name: "김민수",
  qnaResponseRate: 95,
  averageReviewRating: 4.86666,
  instruction: "골프의 모든 것을 친절하게 가르쳐 드립니다",
  careerList: [
    "KPGA 프로골퍼 자격증 보유",
    "골프 아카데미 15년 경력",
    "청소년 골프 국가대표 코치",
    "PGA 투어 캐디 경험",
    "골프 레슨 전문 강사",
    "골프 피팅 전문가",
  ],
  totalLectureCount: 47,
  totalStudentCount: 1250,
  experienceCareerCount: 15,
  certificateCareerCount: 3,
  totalReviewCount: 1500,
};

// 목데이터 - 통계 정보
const mockStatisticsData: LectureStatisticsResponse = {
  videoStatistics: {
    averageWatchedVideos: 8,
    completedStudentsCount: 142,
  },
  assignmentStatistics: {
    recentAssignments: [
      {
        assignmentId: 1,
        assignmentName: "1회차",
        submissionRate: 85,
        submittedCount: 0,
        totalStudentCount: 0,
      },
      {
        assignmentId: 2,
        assignmentName: "2회차",
        submissionRate: 92,
        submittedCount: 0,
        totalStudentCount: 0,
      },
      {
        assignmentId: 3,
        assignmentName: "3회차",
        submissionRate: 78,
        submittedCount: 0,
        totalStudentCount: 0,
      },
      {
        assignmentId: 4,
        assignmentName: "4회차",
        submissionRate: 88,
        submittedCount: 0,
        totalStudentCount: 0,
      },
      {
        assignmentId: 5,
        assignmentName: "4회차",
        submissionRate: 20,
        submittedCount: 0,
        totalStudentCount: 0,
      },
    ],
  },
  ageGroupStatistics: [
    { ageGroup: "20대", femaleCount: 45, maleCount: 38 },
    { ageGroup: "30대", femaleCount: 67, maleCount: 89 },
    { ageGroup: "40대", femaleCount: 52, maleCount: 74 },
    { ageGroup: "50대", femaleCount: 34, maleCount: 56 },
    { ageGroup: "60대+", femaleCount: 18, maleCount: 29 },
  ],
};

const mockReviewData = {
  topReviews: [
    {
      reviewId: 1,
      content:
        "강의 내용이 알차고 이해하기 쉽게 설명해주셨어요. 그랬답니다 그랬답니다 그랬답니다",
      rating: 4.5,
      studentName: "김민수",
      lectureName: "React 기본 강의",
      studentReviewRatio: 0.92,
    },
    {
      reviewId: 2,
      content:
        "예제 코드가 많아서 실습하기 좋았습니다 조금 더 길게 적자면 어쩌고 저저고 저겆저저저저ㅓㅈ.",
      rating: 5.0,
      studentName: "이영희",
      lectureName: "TypeScript 심화 강의",
      studentReviewRatio: 1,
    },
    {
      reviewId: 3,
      content: "설명은 좋았지만 속도가 조금 빨랐습니다.",
      rating: 3.8,
      studentName: "박철수",
      lectureName: "Node.js 서버 개발",
      studentReviewRatio: 0.73,
    },
  ],
};
