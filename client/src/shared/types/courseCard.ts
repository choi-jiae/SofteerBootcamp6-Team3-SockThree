export interface CourseCard {
  courseId: number;
  imageUrl: string;
  teacherName: string;
  title: string;
  days: string[];
  startTime: string;
  endTime: string;
  currentVideo: number;
  maxVideo: number;
  defaultFavorite?: boolean;
  onClick?: () => void;
}
