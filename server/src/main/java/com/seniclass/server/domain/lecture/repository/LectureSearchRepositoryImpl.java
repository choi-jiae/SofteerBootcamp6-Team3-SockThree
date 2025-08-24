package com.seniclass.server.domain.lecture.repository;

import com.seniclass.server.domain.lecture.dto.request.LectureSearchRequest;
import com.seniclass.server.domain.lecture.dto.response.LectureSearchItemResponse;
import com.seniclass.server.domain.lecture.enums.Level;
import com.seniclass.server.domain.lecture.enums.SortType;
import com.seniclass.server.global.service.FileStorageService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import java.sql.Date;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
@Slf4j
public class LectureSearchRepositoryImpl implements LectureSearchRepository {

    @PersistenceContext private final EntityManager entityManager;
    private final FileStorageService fileStorageService;

    @Override
    public Page<LectureSearchItemResponse> searchLectures(
            LectureSearchRequest request, Pageable pageable) {
        long start = System.currentTimeMillis();

        StringBuilder selectSql = new StringBuilder();
        StringBuilder countSql = new StringBuilder();

        List<Object> selectParams = new ArrayList<>();
        List<Object> countParams = new ArrayList<>();

        if (request.hasKeyword()) {
            buildFullTextSearchQuery(selectSql, countSql, request, selectParams, countParams);
        } else {
            buildFilterSearchQuery(selectSql, countSql, request, selectParams, countParams);
        }

        // COUNT
        Query countQuery = entityManager.createNativeQuery(countSql.toString());
        bind(countQuery, countParams);
        long total = toLong(countQuery.getSingleResult());

        // RESULT
        Query resultQuery = entityManager.createNativeQuery(selectSql.toString());
        bind(resultQuery, selectParams);
        resultQuery.setFirstResult((int) pageable.getOffset());
        resultQuery.setMaxResults(pageable.getPageSize());

        @SuppressWarnings("unchecked")
        List<Object[]> rows = resultQuery.getResultList();
        List<LectureSearchItemResponse> content = rows.stream().map(this::map).toList();

        log.info("Search took {}ms, total {}", System.currentTimeMillis() - start, total);
        return new PageImpl<>(content, pageable, total);
    }

    /* ---------- FULLTEXT (복합 MATCH 한 번만) ---------- */
    private void buildFullTextSearchQuery(
            StringBuilder selectSql,
            StringBuilder countSql,
            LectureSearchRequest req,
            List<Object> selectParams,
            List<Object> countParams) {

        String selectClause =
                """
            SELECT
                l.id, l.name, l.instruction, l.description, l.level, l.fee,
                l.start_date, l.end_date, l.max_student, l.image_key,
                t.name AS teacher_name, sc.name AS sub_category_name, mc.name AS main_category_name,
                COALESCE(ls.average_rating, 0.0) AS average_rating,
                COALESCE(ls.review_count, 0) AS review_count,
                COALESCE(ls.bookmark_count, 0) AS bookmark_count,
                COALESCE(ls.enrollment_count, 0) AS enrollment_count,
                MATCH(l.name, l.instruction, l.description) AGAINST (? IN NATURAL LANGUAGE MODE)
                            + CASE WHEN l.name LIKE ? THEN 1.00 ELSE 0 END
                            + CASE WHEN l.instruction LIKE ? THEN 0.50 ELSE 0 END
                            + CASE WHEN l.description LIKE ? THEN 0.25 ELSE 0 END
                            AS relevance_score,
                (
                    (LOG10(1 + COALESCE(ls.enrollment_count, 0)) * 0.5) +
                    (LOG10(1 + COALESCE(ls.bookmark_count, 0)) * 0.15) +
                    ((COALESCE(ls.average_rating, 0.0) / 5.0) * 0.3) +
                    (LOG10(1 + COALESCE(ls.review_count, 0)) * 0.05)
                ) / (LOG10(1 + 1000) * 0.5 + LOG10(1 + 500) * 0.15 + 1.0 * 0.3 + LOG10(1 + 200) * 0.05)
                  AS popularity_score
            """;

        String fromClause =
                """
            FROM lecture l
            INNER JOIN teachers t ON l.teacher_id = t.id
            INNER JOIN sub_category sc ON l.sub_category_id = sc.id
            INNER JOIN main_category mc ON sc.main_category_id = mc.id
            LEFT JOIN lecture_stats ls ON l.id = ls.lecture_id
            """;

        String whereClause =
                """
            WHERE MATCH(l.name, l.instruction, l.description) AGAINST (? IN NATURAL LANGUAGE MODE)
            """;

        selectParams.add(req.query()); // p1 - SELECT relevance
        selectParams.add(req.query()); // p2 - WHERE
        countParams.add(req.query()); // c1 - WHERE

        String kw = "%" + req.query() + "%";
        selectParams.add(kw); // name LIKE ?
        selectParams.add(kw); // instruction LIKE ?
        selectParams.add(kw); // description LIKE ?

        StringBuilder selectFilters = new StringBuilder();
        StringBuilder countFilters = new StringBuilder();
        addFilters(selectFilters, req, selectParams);
        addFilters(countFilters, req, countParams);

        String orderBy = buildOrderClause(req.sort());

        selectSql
                .append(selectClause)
                .append(fromClause)
                .append(whereClause)
                .append(selectFilters)
                .append(orderBy);
        countSql.append("SELECT COUNT(*) ")
                .append(fromClause)
                .append(whereClause)
                .append(countFilters);
    }

    /* ---------- 키워드 없는 필터 검색 ---------- */
    private void buildFilterSearchQuery(
            StringBuilder selectSql,
            StringBuilder countSql,
            LectureSearchRequest req,
            List<Object> selectParams,
            List<Object> countParams) {

        String selectClause =
                """
            SELECT
                l.id, l.name, l.instruction, l.description, l.level, l.fee,
                l.start_date, l.end_date, l.max_student, l.image_key,
                t.name AS teacher_name, sc.name AS sub_category_name, mc.name AS main_category_name,
                COALESCE(ls.average_rating, 0.0) AS average_rating,
                COALESCE(ls.review_count, 0) AS review_count,
                COALESCE(ls.bookmark_count, 0) AS bookmark_count,
                COALESCE(ls.enrollment_count, 0) AS enrollment_count,
                0.0 AS relevance_score,
                (
                    LOG10(1 + COALESCE(ls.enrollment_count, 0)) * 0.5 +
                    LOG10(1 + COALESCE(ls.bookmark_count, 0)) * 0.15 +
                    (COALESCE(ls.average_rating, 0.0) / 5.0) * 0.3 +
                    LOG10(1 + COALESCE(ls.review_count, 0)) * 0.05
                ) AS popularity_score
            """;

        String fromClause =
                """
            FROM lecture l
            INNER JOIN teachers t ON l.teacher_id = t.id
            INNER JOIN sub_category sc ON l.sub_category_id = sc.id
            INNER JOIN main_category mc ON sc.main_category_id = mc.id
            LEFT JOIN lecture_stats ls ON l.id = ls.lecture_id
            """;

        StringBuilder whereSelect = new StringBuilder("WHERE 1=1");
        StringBuilder whereCount = new StringBuilder("WHERE 1=1");
        addFilters(whereSelect, req, selectParams);
        addFilters(whereCount, req, countParams);

        String orderBy = buildOrderClause(req.sort());

        selectSql.append(selectClause).append(fromClause).append(whereSelect).append(orderBy);
        countSql.append("SELECT COUNT(*) ").append(fromClause).append(whereCount);
    }

    /* ---------- 공통: 필터 추가 (두 리스트에 각각 동일 순서로 바인딩) ---------- */
    private void addFilters(StringBuilder where, LectureSearchRequest req, List<Object> params) {
        if (req.hasSubCategoriesFilter()) {
            where.append(" AND sc.name IN (");
            for (int i = 0; i < req.subCategories().size(); i++) {
                if (i > 0) where.append(", ");
                where.append("?");
                params.add(req.subCategories().get(i));
            }
            where.append(")");
        } else if (req.hasCategoryFilter()) {
            where.append(" AND mc.name = ?");
            params.add(req.category());
        }

        if (req.hasLevelsFilter()) {
            where.append(" AND l.level IN (");
            for (int i = 0; i < req.levels().size(); i++) {
                if (i > 0) where.append(", ");
                where.append("?");
                params.add(req.levels().get(i).name());
            }
            where.append(")");
        }

        if (req.startDateFrom() != null) {
            where.append(" AND l.start_date >= ?");
            params.add(req.startDateFrom());
        }
        if (req.startDateTo() != null) {
            where.append(" AND l.start_date <= ?");
            params.add(req.startDateTo());
        }
        if (req.endDateFrom() != null) {
            where.append(" AND l.end_date >= ?");
            params.add(req.endDateFrom());
        }
        if (req.endDateTo() != null) {
            where.append(" AND l.end_date <= ?");
            params.add(req.endDateTo());
        }
        if (req.minFee() != null) {
            where.append(" AND l.fee >= ?");
            params.add(req.minFee());
        }
        if (req.maxFee() != null) {
            where.append(" AND l.fee <= ?");
            params.add(req.maxFee());
        }
    }

    private String buildOrderClause(SortType sort) {
        return switch (sort) {
            case RELEVANCE ->
                    " ORDER BY (relevance_score * 0.7 + popularity_score * 0.3) DESC, l.id DESC";
            case RECENT -> " ORDER BY l.created_dt DESC, l.id DESC";
            case POPULAR -> " ORDER BY popularity_score DESC, l.id DESC";
            case PRICE_ASC -> " ORDER BY l.fee ASC, l.id DESC";
            case PRICE_DESC -> " ORDER BY l.fee DESC, l.id DESC";
            case RATING -> " ORDER BY average_rating DESC, review_count DESC, l.id DESC";
            case START_DATE -> " ORDER BY l.start_date ASC, l.id DESC";
            case RECOMMENDED -> " ORDER BY popularity_score DESC, average_rating DESC, l.id DESC";
        };
    }

    /* ---------- 바인딩/매핑 유틸 ---------- */
    private void bind(Query q, List<Object> params) {
        IntStream.range(0, params.size()).forEach(i -> q.setParameter(i + 1, params.get(i)));
    }

    private long toLong(Object v) {
        if (v == null) return 0L;
        if (v instanceof Number n) return n.longValue();
        throw new IllegalStateException("Unexpected COUNT(*) type: " + v);
    }

    private LectureSearchItemResponse map(Object[] r) {
        return new LectureSearchItemResponse(
                ((Number) r[0]).longValue(), // id
                (String) r[1], // name
                (String) r[2], // instruction
                (String) r[3], // description
                Level.valueOf((String) r[4]), // level
                ((Number) r[5]).intValue(), // fee
                toLocalDate(r[6]), // start
                toLocalDate(r[7]), // end
                ((Number) r[8]).intValue(), // max
                fileStorageService.getFileUrl((String) r[9]), // imageUrl
                (String) r[10], // teacherName
                (String) r[11], // subCategoryName
                (String) r[12], // mainCategoryName
                toDouble(r[13]), // avgRating
                ((Number) r[14]).intValue(), // reviewCount
                ((Number) r[15]).intValue(), // bookmarkCount
                ((Number) r[16]).intValue(), // enrollmentCount
                toDouble(r[17]), // relevance
                toDouble(r[18]), // popularity
                toDouble(r[17]) + toDouble(r[18]) // rank
                );
    }

    private static LocalDate toLocalDate(Object o) {
        if (o == null) return null;
        if (o instanceof LocalDate d) return d;
        if (o instanceof Date d) return d.toLocalDate();
        return LocalDate.parse(String.valueOf(o));
    }

    private static double toDouble(Object o) {
        if (o == null) return 0.0;
        if (o instanceof Number n) return n.doubleValue();
        return Double.parseDouble(String.valueOf(o));
    }
}
