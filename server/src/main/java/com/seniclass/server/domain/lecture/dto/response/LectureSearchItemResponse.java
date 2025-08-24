package com.seniclass.server.domain.lecture.dto.response;

import com.seniclass.server.domain.lecture.domain.Lecture;
import com.seniclass.server.domain.lecture.enums.Level;
import java.time.LocalDate;

public record LectureSearchItemResponse(
        Long id,
        String name,
        String instruction,
        String description,
        Level level,
        Integer fee,
        LocalDate startDate,
        LocalDate endDate,
        Integer maxStudent,
        String imageUrl,
        String teacherName,
        String subCategoryName,
        String mainCategoryName,
        Double averageRating,
        Integer reviewCount,
        Integer bookmarkCount,
        Integer enrollmentCount,
        Double relevanceScore,
        Double popularityScore,
        Double rankScore) {
    public static LectureSearchItemResponse from(
            Lecture lecture,
            String imageUrl,
            Double averageRating,
            Integer reviewCount,
            Integer bookmarkCount,
            Integer enrollmentCount,
            Double relevanceScore,
            Double popularityScore,
            Double rankScore) {

        return new LectureSearchItemResponse(
                lecture.getId(),
                lecture.getName(),
                lecture.getInstruction(),
                lecture.getDescription(),
                lecture.getLevel(),
                lecture.getFee(),
                lecture.getStartDate(),
                lecture.getEndDate(),
                lecture.getMaxStudent(),
                imageUrl,
                lecture.getTeacher().getName(),
                lecture.getSubCategory().getName(),
                lecture.getSubCategory().getMainCategory().getName(),
                averageRating != null ? averageRating : 0.0,
                reviewCount != null ? reviewCount : 0,
                bookmarkCount != null ? bookmarkCount : 0,
                enrollmentCount != null ? enrollmentCount : 0,
                relevanceScore,
                popularityScore,
                rankScore);
    }

    public static LectureSearchItemResponse from(Lecture lecture, String imageUrl) {
        return from(lecture, imageUrl, null, null, null, null, null, null, null);
    }
}
