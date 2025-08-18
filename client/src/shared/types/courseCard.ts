export interface Course {
  courseId: number;
  imageUrl: string;
  teacherName: string;
  title: string;
  days: string[];
  startTime: string;
  endTime: string;
  isEnded: boolean;
}

export interface CourseWithProgress extends Course {
  currentVideo?: number;
  maxVideo?: number;
}

export interface CourseWithDetail extends Course {
  rating?: number;
  reviews?: number;
  price?: number;
  isHeartButton?: boolean;
  defaultFavorite?: boolean;
}
