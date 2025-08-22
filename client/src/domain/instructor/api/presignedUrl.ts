export const uploadVideoToS3 = async (
  presignedUrl: string,
  file: File
): Promise<void> => {
  try {
    const response = await fetch(presignedUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
        "x-amz-server-side-encryption": "AES256",
      },
      body: file,
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(
        `S3 업로드 실패 (${response.status}): ${response.statusText}\n${body}`
      );
    }
  } catch (error) {
    console.error("S3 업로드 중 오류 발생:", error);
    throw error;
  }
};
