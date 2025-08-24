package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.lecture.dto.request.LectureSearchRequest;
import com.seniclass.server.domain.lecture.dto.response.CacheableLectureSearchResponse;
import com.seniclass.server.domain.lecture.dto.response.LectureSimpleCardResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class LectureSearchServiceImpl implements LectureSearchService {

    private final LectureCacheService lectureCacheService;

    @Override
    public Page<LectureSimpleCardResponse> searchLectures(LectureSearchRequest request) {
        log.info(
                "강의 검색 요청: 키워드={}, 카테고리={}, 서브카테고리={}, 정렬={}, 페이지={}/{}",
                request.query(),
                request.category(),
                request.subCategories(),
                request.sort(),
                request.page(),
                request.size());

        long startTime = System.currentTimeMillis();

        // 캐시 서비스를 통한 검색 수행 (별도 빈이므로 프록시 동작)
        CacheableLectureSearchResponse cacheableResponse =
                lectureCacheService.searchLecturesWithCache(request);

        // 캐시된 결과를 Page 객체로 변환하여 반환
        Pageable pageable = request.pageable();
        Page<LectureSimpleCardResponse> result =
                new PageImpl<>(
                        cacheableResponse.content(), pageable, cacheableResponse.totalElements());

        long searchTime = System.currentTimeMillis() - startTime;
        log.info("검색 완료: {}개 결과, 검색시간: {}ms", cacheableResponse.totalElements(), searchTime);

        return result;
    }
}
