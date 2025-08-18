export interface CourseCard {
  courseId: number;
  imageUrl: string;
  teacherName: string;
  title: string;
  days: string[];
  startTime: string;
  endTime: string;
  currentVideo?: number;
  maxVideo?: number;
  rating?: number;
  reviews?: number;
  price?: number;
  isHeartButton?: boolean;
  defaultFavorite?: boolean;
  onClick?: () => void;
}
