package com.seniclass.server.domain.lecture.domain;

import com.seniclass.server.domain.common.model.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(
        name = "lecture_stats",
        indexes = {
            // 통계 조회용 인덱스
            @Index(
                    name = "idx_stats_popular",
                    columnList = "enrollment_count DESC, review_count DESC, average_rating DESC"),
            @Index(
                    name = "idx_stats_rating",
                    columnList = "average_rating DESC, review_count DESC"),
            @Index(name = "idx_stats_updated", columnList = "updated_dt")
        })
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LectureStats extends BaseTimeEntity {

    @Id
    @Column(name = "lecture_id")
    private Long lectureId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "lecture_id")
    private Lecture lecture;

    @Column(name = "review_count", nullable = false)
    private Integer reviewCount = 0;

    @Column(name = "average_rating", nullable = false)
    private Double averageRating = 0.0;

    @Column(name = "bookmark_count", nullable = false)
    private Integer bookmarkCount = 0;

    @Column(name = "enrollment_count", nullable = false)
    private Integer enrollmentCount = 0;

    @Builder(access = AccessLevel.PRIVATE)
    private LectureStats(
            Lecture lecture,
            Integer reviewCount,
            Double averageRating,
            Integer bookmarkCount,
            Integer enrollmentCount) {
        this.lecture = lecture;
        this.lectureId = lecture.getId();
        this.reviewCount = reviewCount;
        this.averageRating = averageRating;
        this.bookmarkCount = bookmarkCount;
        this.enrollmentCount = enrollmentCount;
    }

    public static LectureStats createLectureStats(
            Lecture lecture,
            Integer reviewCount,
            Double averageRating,
            Integer bookmarkCount,
            Integer enrollmentCount) {
        return LectureStats.builder()
                .lecture(lecture)
                .reviewCount(reviewCount)
                .averageRating(averageRating)
                .bookmarkCount(bookmarkCount)
                .enrollmentCount(enrollmentCount)
                .build();
    }
}
