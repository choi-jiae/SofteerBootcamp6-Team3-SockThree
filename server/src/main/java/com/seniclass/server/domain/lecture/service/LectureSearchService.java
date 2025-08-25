package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.lecture.dto.request.LectureSearchRequest;
import com.seniclass.server.domain.lecture.dto.response.AutocompleteResponse;
import com.seniclass.server.domain.lecture.dto.response.LectureSimpleCardResponse;
import java.util.List;
import org.springframework.data.domain.Page;

public interface LectureSearchService {

    /** 통합 강의 검색 - 키워드 검색, 필터링, 정렬을 모두 처리하는 단일 API - 모든 필터 조건과 정렬 옵션의 자유로운 조합 지원 */
    Page<LectureSimpleCardResponse> searchLectures(LectureSearchRequest request);

    /** 검색어 자동완성 조회 (FULLTEXT 검색 기반) */
    List<AutocompleteResponse> getAutocompleteResults(String query, Integer limit);
}
