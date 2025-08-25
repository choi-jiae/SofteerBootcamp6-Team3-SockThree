package com.seniclass.server.domain.lecture.repository;

import com.seniclass.server.domain.lecture.dto.response.AutocompleteResponse;
import java.util.List;

public interface LectureAutocompleteRepository {

    /**
     * 검색어 자동완성 조회 (FULLTEXT 검색 기반) - 강의명, 강의 설명, 강의 지시사항을 대상으로 FULLTEXT 검색 - 관련도 + 인기도 기반 정렬 (통계
     * 데이터 활용)
     *
     * @param query 검색 키워드 (최소 1글자)
     * @param limit 최대 결과 수 (기본 10개)
     * @return 자동완성 결과 리스트
     */
    List<AutocompleteResponse> findAutocompleteResults(String query, int limit);
}
