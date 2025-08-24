package com.seniclass.server.domain.lecture.controller;

import com.seniclass.server.domain.auth.domain.RequireAuth;
import com.seniclass.server.domain.auth.enums.UserRole;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.CacheManager;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Cache Management", description = "캐시 관리 API")
@RestController
@RequestMapping("/cache")
@RequiredArgsConstructor
@Slf4j
public class CacheManagementController {

    private final CacheManager cacheManager;
    private final RedisTemplate<String, Object> redisTemplate;

    @Operation(summary = "캐시 상태 조회", description = "Redis 캐시의 현재 상태를 조회합니다")
    @GetMapping("/status")
    @RequireAuth(roles = {UserRole.ADMIN})
    public ResponseEntity<Map<String, Object>> getCacheStatus() {
        Map<String, Object> status = new HashMap<>();

        try {
            // 현재 사용 중인 캐시만 조회
            Set<String> searchKeys = redisTemplate.keys("searchResults*");
            status.put("searchResults_keys_count", searchKeys != null ? searchKeys.size() : 0);

            // Redis 연결 상태
            status.put("redis_connected", true);
            status.put("cache_manager_type", cacheManager.getClass().getSimpleName());

        } catch (Exception e) {
            log.error("Failed to get cache status", e);
            status.put("redis_connected", false);
            status.put("error", e.getMessage());
        }

        return ResponseEntity.ok(status);
    }

    @Operation(summary = "특정 캐시 초기화", description = "지정된 캐시를 초기화합니다")
    @DeleteMapping("/{cacheName}")
    @RequireAuth(roles = {UserRole.ADMIN})
    public ResponseEntity<Map<String, String>> clearCache(@PathVariable String cacheName) {
        Map<String, String> response = new HashMap<>();

        try {
            if (cacheManager.getCache(cacheName) != null) {
                cacheManager.getCache(cacheName).clear();
                response.put("status", "success");
                response.put("message", "Cache '" + cacheName + "' cleared successfully");
                log.info("Cache '{}' cleared by admin", cacheName);
            } else {
                response.put("status", "error");
                response.put("message", "Cache '" + cacheName + "' not found");
            }
        } catch (Exception e) {
            log.error("Failed to clear cache: {}", cacheName, e);
            response.put("status", "error");
            response.put("message", "Failed to clear cache: " + e.getMessage());
        }

        return ResponseEntity.ok(response);
    }

    @Operation(summary = "검색 캐시 초기화", description = "검색 결과 캐시를 초기화합니다")
    @DeleteMapping("/search")
    @RequireAuth(roles = {UserRole.ADMIN})
    public ResponseEntity<Map<String, String>> clearSearchCache() {
        Map<String, String> response = new HashMap<>();

        try {
            if (cacheManager.getCache("searchResults") != null) {
                cacheManager.getCache("searchResults").clear();
                response.put("status", "success");
                response.put("message", "Search cache cleared successfully");
                log.info("Search cache cleared by admin");
            } else {
                response.put("status", "error");
                response.put("message", "Search cache not found");
            }
        } catch (Exception e) {
            log.error("Failed to clear search cache", e);
            response.put("status", "error");
            response.put("message", "Failed to clear cache: " + e.getMessage());
        }

        return ResponseEntity.ok(response);
    }
}
