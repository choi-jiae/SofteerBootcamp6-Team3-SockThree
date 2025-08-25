package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.lecture.domain.UploadTime;
import com.seniclass.server.domain.lecture.dto.request.LectureSearchRequest;
import com.seniclass.server.domain.lecture.dto.response.CacheableLectureSearchResponse;
import com.seniclass.server.domain.lecture.dto.response.LectureSearchItemResponse;
import com.seniclass.server.domain.lecture.dto.response.LectureSimpleCardResponse;
import com.seniclass.server.domain.lecture.repository.LectureSearchRepository;
import com.seniclass.server.domain.lecture.repository.UploadTimeRepository;
import java.time.DayOfWeek;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class LectureCacheService {

    private final LectureSearchRepository lectureSearchRepository;
    private final UploadTimeRepository uploadTimeRepository;

    @Cacheable(
            value = "searchResults",
            key =
                    "'search:' + #request.query() + ':' + #request.category() + ':' + #request.subCategories() + ':' + #request.levels() + ':' + #request.sort() + ':' + #request.recommendCategoryId() + ':' + #request.page() + ':' + #request.size()",
            condition =
                    "#request.hasKeyword() || #request.hasCategoryFilter() || #request.hasSubCategoriesFilter() || #request.hasPriceRangeFilter() || #request.isRecommendedSearch()")
    public CacheableLectureSearchResponse searchLecturesWithCache(LectureSearchRequest request) {
        Pageable pageable = request.pageable();

        try {
            // 기본 검색 수행
            Page<LectureSearchItemResponse> results =
                    lectureSearchRepository.searchLectures(request, pageable);

            // 강의 ID 목록 추출
            List<Long> lectureIds =
                    new ArrayList<>(
                            results.getContent().stream()
                                    .map(LectureSearchItemResponse::id)
                                    .toList());

            // 각 강의의 업로드 요일 조회 (배치 처리)
            Map<Long, List<DayOfWeek>> uploadDaysMap = getUploadDaysForLectures(lectureIds);

            // LectureSearchItemResponse를 LectureSimpleCardResponse로 변환
            List<LectureSimpleCardResponse> simpleCardResponses =
                    new ArrayList<>(
                            results.getContent().stream()
                                    .map(
                                            item ->
                                                    LectureSimpleCardResponse.of(
                                                            item.id(),
                                                            item.imageUrl(),
                                                            item.teacherName(),
                                                            item.name(),
                                                            uploadDaysMap.getOrDefault(
                                                                    item.id(),
                                                                    new ArrayList<>()), // 업로드 요일 목록
                                                            item.averageRating(),
                                                            item.reviewCount(),
                                                            item.fee(),
                                                            item.startDate(),
                                                            item.endDate()))
                                    .toList());

            return CacheableLectureSearchResponse.from(
                    simpleCardResponses,
                    request.page(),
                    request.size(),
                    results.getTotalElements());

        } catch (Exception e) {
            log.error("강의 검색 중 오류 발생", e);
            throw new RuntimeException("강의 검색 중 오류가 발생했습니다.", e);
        }
    }

    /** 여러 강의의 업로드 요일을 한번에 조회하는 헬퍼 메서드 */
    private Map<Long, List<DayOfWeek>> getUploadDaysForLectures(List<Long> lectureIds) {
        if (lectureIds.isEmpty()) {
            return Map.of();
        }

        // 모든 강의의 UploadTime을 한 번에 조회
        List<UploadTime> allUploadTimes = uploadTimeRepository.findAllByLectureIdIn(lectureIds);

        // 강의ID별로 그룹핑하여 업로드 요일 목록 생성
        return allUploadTimes.stream()
                .collect(
                        Collectors.groupingBy(
                                uploadTime -> uploadTime.getLecture().getId(),
                                Collectors.mapping(
                                        UploadTime::getDayOfWeek,
                                        Collectors.collectingAndThen(
                                                Collectors.toList(),
                                                list ->
                                                        new ArrayList<>(
                                                                list.stream()
                                                                        .distinct()
                                                                        .toList())))));
    }
}
