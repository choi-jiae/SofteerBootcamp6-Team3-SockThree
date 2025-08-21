package com.seniclass.server.domain.lecture.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** FULLTEXT 인덱스 생성, 강의 통계 테이블 초기 데이터 생성 */
@Component
@RequiredArgsConstructor
@Slf4j
public class LectureSearchInitializer implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;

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
            log.info("Initializing lecture stats...");

            // 기존 통계 데이터 개수 확인
            String countSql = "SELECT COUNT(*) FROM lecture_stats";
            Integer statsCount = jdbcTemplate.queryForObject(countSql, Integer.class);

            if (statsCount == null || statsCount == 0) {
                // 모든 강의에 대한 초기 통계 데이터 생성
                String initStatsSql =
                        """
                    INSERT INTO lecture_stats (lecture_id, review_count, average_rating, bookmark_count, enrollment_count, created_dt, updated_dt)
                    SELECT
                        l.id,
                        COALESCE(r.review_count, 0) as review_count,
                        COALESCE(r.avg_rating, 0.0) as average_rating,
                        COALESCE(b.bookmark_count, 0) as bookmark_count,
                        COALESCE(e.enrollment_count, 0) as enrollment_count,
                        NOW(6),
                        NOW(6)
                    FROM lecture l
                    LEFT JOIN (
                        SELECT lecture_id, COUNT(*) as review_count, AVG(rating) as avg_rating
                        FROM review
                        GROUP BY lecture_id
                    ) r ON l.id = r.lecture_id
                    LEFT JOIN (
                        SELECT lecture_id, COUNT(*) as bookmark_count
                        FROM lecture_bookmark
                        GROUP BY lecture_id
                    ) b ON l.id = b.lecture_id
                    LEFT JOIN (
                        SELECT lecture_id, COUNT(*) as enrollment_count
                        FROM lecture_enrollment
                        GROUP BY lecture_id
                    ) e ON l.id = e.lecture_id
                    """;

                int insertedCount = jdbcTemplate.update(initStatsSql);
                log.info("Initialized stats for {} lectures", insertedCount);
            } else {
                log.info(
                        "Lecture stats already exist ({} records), skipping initialization",
                        statsCount);
            }

        } catch (Exception e) {
            log.warn("Failed to initialize lecture stats: {}", e.getMessage());
        }
    }
}
