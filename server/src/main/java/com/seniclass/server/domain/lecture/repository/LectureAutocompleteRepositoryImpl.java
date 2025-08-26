package com.seniclass.server.domain.lecture.repository;

import com.seniclass.server.domain.lecture.dto.response.AutocompleteResponse;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
@Slf4j
public class LectureAutocompleteRepositoryImpl implements LectureAutocompleteRepository {

    @PersistenceContext private final EntityManager entityManager;

    @Override
    public List<AutocompleteResponse> findAutocompleteResults(String query, int limit) {
        if (query == null || query.trim().isEmpty()) {
            return List.of();
        }

        String searchTerm = query.trim();

        // FULLTEXT 검색 기반 강의명 자동완성
        String sql =
                """
            SELECT
                l.name as text,
                MAX(
                    (
                        MATCH(l.name, l.instruction, l.description) AGAINST (? IN NATURAL LANGUAGE MODE)
                        + CASE WHEN l.name LIKE ? THEN 2.0 ELSE 0 END
                        + CASE WHEN l.instruction LIKE ? THEN 1.0 ELSE 0 END
                        + CASE WHEN l.description LIKE ? THEN 0.5 ELSE 0 END
                    ) +
                    (
                        (LOG10(1 + COALESCE(ls.enrollment_count, 0)) * 0.4) +
                        (LOG10(1 + COALESCE(ls.bookmark_count, 0)) * 0.2) +
                        ((COALESCE(ls.average_rating, 0.0) / 5.0) * 0.3) +
                        (LOG10(1 + COALESCE(ls.review_count, 0)) * 0.1)
                    )
                ) as score
            FROM lecture l
            LEFT JOIN lecture_stats ls ON l.id = ls.lecture_id
            WHERE MATCH(l.name, l.instruction, l.description) AGAINST (? IN NATURAL LANGUAGE MODE)
            GROUP BY l.name
            ORDER BY score DESC
            LIMIT ?
            """;

        Query query_obj = entityManager.createNativeQuery(sql);

        String likePattern = "%" + searchTerm + "%";

        // 파라미터 바인딩
        query_obj.setParameter(1, searchTerm); // FULLTEXT MATCH
        query_obj.setParameter(2, likePattern); // name LIKE
        query_obj.setParameter(3, likePattern); // instruction LIKE
        query_obj.setParameter(4, likePattern); // description LIKE
        query_obj.setParameter(5, searchTerm); // WHERE MATCH
        query_obj.setParameter(6, limit); // LIMIT

        @SuppressWarnings("unchecked")
        List<Object[]> results = query_obj.getResultList();

        List<AutocompleteResponse> responses = new ArrayList<>();
        for (Object[] row : results) {
            String text = (String) row[0];
            Double score = toDouble(row[1]);

            responses.add(new AutocompleteResponse(text, score));
        }

        log.info("Autocomplete search for '{}' returned {} results", searchTerm, responses.size());
        return responses;
    }

    private Double toDouble(Object obj) {
        if (obj == null) return 0.0;
        if (obj instanceof Number num) return num.doubleValue();
        return Double.parseDouble(obj.toString());
    }
}
