package com.seniclass.server.domain.statistics.domain;

import com.seniclass.server.domain.category.domain.SubCategory;
import com.seniclass.server.domain.common.model.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SubCategoryAnalytics extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sub_category_id", nullable = false, unique = true)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private SubCategory subCategory;

    @Column(nullable = false)
    private Integer averageFee;

    @Column(nullable = false)
    private Integer averageMaxStudent;

    @Builder
    private SubCategoryAnalytics(
            SubCategory subCategory, Integer averageFee, Integer averageMaxStudent) {
        this.subCategory = subCategory;
        this.averageFee = averageFee;
        this.averageMaxStudent = averageMaxStudent;
    }

    public static SubCategoryAnalytics create(
            SubCategory subCategory, Integer averageFee, Integer averageMaxStudent) {
        return SubCategoryAnalytics.builder()
                .subCategory(subCategory)
                .averageFee(averageFee)
                .averageMaxStudent(averageMaxStudent)
                .build();
    }

    public void update(Integer averageFee, Integer averageMaxStudent) {
        this.averageFee = averageFee;
        this.averageMaxStudent = averageMaxStudent;
    }
}
