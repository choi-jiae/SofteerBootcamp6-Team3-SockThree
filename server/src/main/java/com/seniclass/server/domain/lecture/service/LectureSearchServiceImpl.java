package com.seniclass.server.domain.lecture.service;

import com.seniclass.server.domain.lecture.domain.UploadTime;
import com.seniclass.server.domain.lecture.dto.request.LectureSearchRequest;
import com.seniclass.server.domain.lecture.dto.response.LectureSearchItemResponse;
import com.seniclass.server.domain.lecture.dto.response.LectureSimpleCardResponse;
import com.seniclass.server.domain.lecture.repository.LectureSearchRepository;
import com.seniclass.server.domain.lecture.repository.UploadTimeRepository;
import java.time.DayOfWeek;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class LectureSearchServiceImpl implements LectureSearchService {

    private final LectureSearchRepository lectureSearchRepository;
    private final UploadTimeRepository uploadTimeRepository;

    @Override
    @Cacheable(
            value = "searchResults",
            key =
                    "'search:' + #request.query() + ':' + #request.category() + ':' + #request.subCategories() + ':' + #request.levels() + ':' + #request.sort() + ':' + #request.recommendCategoryId() + ':' + #request.page() + ':' + #request.size()",
            condition =
                    "#request.hasKeyword() || #request.hasCategoryFilter() || #request.hasSubCategoriesFilter() || #request.hasPriceRangeFilter() || #request.isRecommendedSearch()")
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
        Pageable pageable = PageRequest.of(request.page(), request.size());

        try {
            // 기본 검색 수행
            Page<LectureSearchItemResponse> results =
                    lectureSearchRepository.searchLectures(request, pageable);

            // 강의 ID 목록 추출
            List<Long> lectureIds =
                    results.getContent().stream().map(LectureSearchItemResponse::id).toList();

            // 각 강의의 업로드 요일 조회 (배치 처리)
            Map<Long, List<DayOfWeek>> uploadDaysMap = getUploadDaysForLectures(lectureIds);

            // LectureSearchItemResponse를 LectureSimpleCardResponse로 변환
            List<LectureSimpleCardResponse> simpleCardResponses =
                    results.getContent().stream()
                            .map(
                                    item ->
                                            LectureSimpleCardResponse.of(
                                                    item.id(),
                                                    item.imageUrl(),
                                                    item.teacherName(),
                                                    item.name(),
                                                    uploadDaysMap.getOrDefault(
                                                            item.id(), List.of()), // 업로드 요일 목록
                                                    item.averageRating(),
                                                    item.reviewCount(),
                                                    item.fee(),
                                                    item.startDate(),
                                                    item.endDate()))
                            .toList();

            long searchTime = System.currentTimeMillis() - startTime;
            log.info("검색 완료: {}개 결과, 검색시간: {}ms", results.getTotalElements(), searchTime);

            return new PageImpl<>(simpleCardResponses, pageable, results.getTotalElements());

        } catch (Exception e) {
            log.error("강의 검색 중 오류 발생", e);
            throw new RuntimeException("강의 검색 중 오류가 발생했습니다.", e);
        }
    }

    /** 여러 강의의 업로드 요일을 한번에 조회하는 헬퍼 메서드 */
    private Map<Long, List<DayOfWeek>> getUploadDaysForLectures(List<Long> lectureIds) {
        return lectureIds.stream()
                .collect(
                        Collectors.toMap(
                                lectureId -> lectureId,
                                lectureId -> {
                                    try {
                                        // 각 강의의 업로드 시간 조회
                                        List<UploadTime> uploadTimes =
                                                uploadTimeRepository.findAllByLectureId(lectureId);
                                        return uploadTimes.stream()
                                                .map(UploadTime::getDayOfWeek)
                                                .distinct()
                                                .toList();
                                    } catch (Exception e) {
                                        // 업로드 시간이 없는 경우 빈 리스트 반환
                                        return List.of();
                                    }
                                }));
    }
}
