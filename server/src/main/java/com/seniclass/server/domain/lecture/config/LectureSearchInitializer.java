package com.seniclass.server.domain.lecture.config;

import com.seniclass.server.domain.lecture.service.LectureStatsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** FULLTEXT 인덱스 생성 및 통계 초기화 */
@Component
@RequiredArgsConstructor
@Slf4j
public class LectureSearchInitializer implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;
    private final LectureStatsService lectureStatsService;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        try {
            log.info("Starting lecture search optimization setup...");

            createFulltextIndexes();
            initializeLectureStats();

            log.info("Lecture search optimization setup completed successfully");
        } catch (Exception e) {
            log.error("Failed to setup lecture search optimization", e);
            // 운영 환경에서는 실패해도 애플리케이션 시작을 막지 않음
        }
    }

    private void createFulltextIndexes() {
        try {
            log.info("Creating FULLTEXT indexes for lecture search...");

            // 기존 FULLTEXT 인덱스가 있는지 확인
            String checkIndexSql =
                    """
                SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
                WHERE TABLE_SCHEMA = DATABASE()
                AND TABLE_NAME = 'lecture'
                AND INDEX_NAME = 'ft_lecture_search'
                """;

            Integer indexCount = jdbcTemplate.queryForObject(checkIndexSql, Integer.class);

            if (indexCount == null || indexCount == 0) {
                // FULLTEXT 인덱스 생성 (한글 최적화 ngram 파서 사용)
                String createFulltextIndexSql =
                        """
                    ALTER TABLE lecture
                    ADD FULLTEXT INDEX ft_lecture_search (name, instruction, description)
                    WITH PARSER ngram
                    """;

                jdbcTemplate.execute(createFulltextIndexSql);
                log.info("FULLTEXT index created successfully");
            } else {
                log.info("FULLTEXT index already exists, skipping creation");
            }

        } catch (Exception e) {
            log.warn("Failed to create FULLTEXT indexes: {}", e.getMessage());
            // FULLTEXT 인덱스 생성 실패는 치명적이지 않음 (일반 LIKE 검색으로 fallback)
        }
    }

    private void initializeLectureStats() {
        try {
            log.info("Initializing lecture statistics...");

            // 서비스의 refresh 로직을 활용해서 모든 강의 통계 초기화
            lectureStatsService.refreshAllLectureStats();

            log.info("Lecture statistics initialization completed");
        } catch (Exception e) {
            log.warn("Failed to initialize lecture statistics: {}", e.getMessage());
            // 통계 초기화 실패는 치명적이지 않음 (런타임에 개별 업데이트됨)
        }
    }
}
