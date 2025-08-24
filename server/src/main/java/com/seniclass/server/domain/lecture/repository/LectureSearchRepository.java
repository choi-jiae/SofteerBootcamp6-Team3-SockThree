package com.seniclass.server.domain.lecture.repository;

import com.seniclass.server.domain.lecture.dto.request.LectureSearchRequest;
import com.seniclass.server.domain.lecture.dto.response.LectureSearchItemResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface LectureSearchRepository {

    /** FULLTEXT 검색 (관련도 기반) - 다중 필터 지원 - 모든 정렬 옵션 지원 (인기순, 최신순, 가격순, 평점순 등) */
    Page<LectureSearchItemResponse> searchLectures(LectureSearchRequest request, Pageable pageable);
}
