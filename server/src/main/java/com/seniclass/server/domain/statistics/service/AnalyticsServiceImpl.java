package com.seniclass.server.domain.statistics.service;

import com.seniclass.server.domain.category.domain.SubCategory;
import com.seniclass.server.domain.category.repository.SubCategoryRepository;
import com.seniclass.server.domain.lecture.repository.LectureRepository;
import com.seniclass.server.domain.statistics.domain.SubCategoryAnalytics;
import com.seniclass.server.domain.statistics.repository.SubCategoryAnalyticsRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class AnalyticsServiceImpl implements AnalyticsService {

    private final SubCategoryRepository subCategoryRepository;
    private final LectureRepository lectureRepository;
    private final SubCategoryAnalyticsRepository subCategoryAnalyticsRepository;

    @Override
    @Scheduled(cron = "0 0 * * * *") //
    @Transactional
    public void updateSubCategoryAnalytics() {
        log.info("Starting sub-category analytics update job.");
        List<SubCategory> subCategories = subCategoryRepository.findAll();

        for (SubCategory subCategory : subCategories) {
            Long subCategoryId = subCategory.getId();

            Double rawAverageFee = lectureRepository.averageFeeBySubCategoryId(subCategoryId);
            Double rawAverageMaxStudent =
                    lectureRepository.averageMaxStudentBySubCategoryId(subCategoryId);

            // Handle cases where there are no lectures for a subcategory and apply rounding
            Integer averageFee =
                    (rawAverageFee == null) ? 0 : (int) (Math.round(rawAverageFee / 100.0) * 100);
            Integer averageMaxStudent =
                    (rawAverageMaxStudent == null) ? 0 : (int) Math.round(rawAverageMaxStudent);

            SubCategoryAnalytics analytics =
                    subCategoryAnalyticsRepository
                            .findBySubCategoryId(subCategoryId)
                            .orElse(
                                    SubCategoryAnalytics.create(
                                            subCategory, averageFee, averageMaxStudent));

            analytics.update(averageFee, averageMaxStudent);

            subCategoryAnalyticsRepository.save(analytics);
        }
        log.info("Finished sub-category analytics update job.");
    }
}
