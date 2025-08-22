package com.seniclass.server.domain.statistics.repository;

import com.seniclass.server.domain.statistics.domain.SubCategoryAnalytics;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SubCategoryAnalyticsRepository extends JpaRepository<SubCategoryAnalytics, Long> {
    Optional<SubCategoryAnalytics> findBySubCategoryId(Long subCategoryId);
}
