import React, { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

export interface UploadProgress {
  videoId?: number; // 서버에서 받은 video ID (presigned URL 응답 후 설정)
  localVideoId: string; // 로컬 비디오 ID (매핑용)
  videoTitle: string;
  progress: number;
  status: "pending" | "uploading" | "completed" | "error";
  error?: string;
}

interface UploadContextType {
  uploadProgresses: UploadProgress[];
  isUploading: boolean;
  startUpload: (videos: { localVideoId: string; videoTitle: string }[]) => void;
  updateProgressByVideoId: (videoId: number, progress: number) => void;
  updateStatusByVideoId: (
    videoId: number,
    status: UploadProgress["status"],
    error?: string
  ) => void;
  updateProgressByLocalId: (localVideoId: string, progress: number) => void;
  updateStatusByLocalId: (
    localVideoId: string,
    status: UploadProgress["status"],
    error?: string
  ) => void;
  setServerVideoId: (localVideoId: string, serverVideoId: number) => void;
  finishUpload: () => void;
  clearProgress: () => void;
}

const UploadContext = createContext<UploadContextType | undefined>(undefined);

export const useUploadContext = () => {
  const context = useContext(UploadContext);
  if (!context) {
    throw new Error("useUploadContext must be used within UploadProvider");
  }
  return context;
};

interface UploadProviderProps {
  children: ReactNode;
}

export const UploadProvider: React.FC<UploadProviderProps> = ({ children }) => {
  const [uploadProgresses, setUploadProgresses] = useState<UploadProgress[]>(
    []
  );
  const [isUploading, setIsUploading] = useState(false);

  const startUpload = (
    videos: { localVideoId: string; videoTitle: string }[]
  ) => {
    const initialProgresses = videos.map((video) => ({
      localVideoId: video.localVideoId,
      videoTitle: video.videoTitle,
      progress: 0,
      status: "pending" as const,
    }));

    setUploadProgresses(initialProgresses);
    setIsUploading(true);
  };

  const updateProgressByVideoId = (videoId: number, progress: number) => {
    setUploadProgresses((prev) =>
      prev.map((p) =>
        p.videoId === videoId ? { ...p, progress: Math.min(progress, 100) } : p
      )
    );
  };

  const updateStatusByVideoId = (
    videoId: number,
    status: UploadProgress["status"],
    error?: string
  ) => {
    setUploadProgresses((prev) =>
      prev.map((p) =>
        p.videoId === videoId
          ? {
              ...p,
              status,
              error,
              ...(status === "completed" && { progress: 100 }),
            }
          : p
      )
    );
  };

  const updateProgressByLocalId = (localVideoId: string, progress: number) => {
    setUploadProgresses((prev) =>
      prev.map((p) =>
        p.localVideoId === localVideoId
          ? { ...p, progress: Math.min(progress, 100) }
          : p
      )
    );
  };

  const updateStatusByLocalId = (
    localVideoId: string,
    status: UploadProgress["status"],
    error?: string
  ) => {
    setUploadProgresses((prev) =>
      prev.map((p) =>
        p.localVideoId === localVideoId
          ? {
              ...p,
              status,
              error,
              ...(status === "completed" && { progress: 100 }),
            }
          : p
      )
    );
  };

  const setServerVideoId = (localVideoId: string, serverVideoId: number) => {
    setUploadProgresses((prev) =>
      prev.map((p) =>
        p.localVideoId === localVideoId ? { ...p, videoId: serverVideoId } : p
      )
    );
  };

  const finishUpload = () => {
    setIsUploading(false);
  };

  const clearProgress = () => {
    setUploadProgresses([]);
    setIsUploading(false);
  };

  const value: UploadContextType = {
    uploadProgresses,
    isUploading,
    startUpload,
    updateProgressByVideoId,
    updateStatusByVideoId,
    updateProgressByLocalId,
    updateStatusByLocalId,
    setServerVideoId,
    finishUpload,
    clearProgress,
  };

  return (
    <UploadContext.Provider value={value}>{children}</UploadContext.Provider>
  );
};
