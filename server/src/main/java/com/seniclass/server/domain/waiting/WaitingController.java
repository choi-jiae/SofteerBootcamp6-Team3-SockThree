package com.seniclass.server.domain.waiting;

import static com.seniclass.server.domain.auth.enums.UserRole.ADMIN;

import com.seniclass.server.domain.auth.domain.RequireAuth;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/wait")
@RequiredArgsConstructor
public class WaitingController {

    private final WaitingService waitingService;

    // === 관리자 전용 ===
    @PostMapping("/config")
    @RequireAuth(roles = ADMIN)
    public void upsert(
            @RequestParam String key, @RequestParam boolean enabled, @RequestParam int capacity) {
        waitingService.upsertConfig(key, enabled, capacity);
    }

    @GetMapping("/config")
    public Map<Object, Object> get(@RequestParam String key) {
        return waitingService.getConfig(key);
    }

    // === 대기/점유 공용 ===
    @GetMapping("/status")
    public WaitingService.Status status(
            @RequestParam String key,
            HttpServletRequest req) {
        String effectiveSid = resolveSidOrThrow(req);
        return waitingService.status(key, effectiveSid);
    }

    @PostMapping("/heartbeat/queue")
    public Map<String, Object> hbQueue(
            @RequestParam String key,
            HttpServletRequest req) {
        String effectiveSid = resolveSidOrThrow(req);
        return waitingService.heartbeatQueue(key, effectiveSid);
    }

    @PostMapping("/heartbeat/occupy")
    public void hbOccupy(
            @RequestParam String key,
            HttpServletRequest req) {
        String effectiveSid = resolveSidOrThrow(req);
        waitingService.heartbeatOccupy(key, effectiveSid);
    }

    @PostMapping("/release")
    public void release(
            @RequestParam String key,
            HttpServletRequest req) {
        String effectiveSid = resolveSidOrThrow(req);
        waitingService.release(key, effectiveSid);
    }

    // === 관리자 조회 ===
    @GetMapping("/keys")
    public Set<Object> keys() {
        return waitingService.allKeys();
    }

    /** 특정 key의 큐 상태 조회 (상위 N개만 미리보기) */
    @GetMapping("/inspect")
    public WaitingService.InspectResult inspect(
            @RequestParam String key, @RequestParam(defaultValue = "20") int limit) {
        return waitingService.inspect(key, Math.max(1, Math.min(limit, 200)));
    }

    /** 모든 key에 대한 요약(점유/대기 카운트만) */
    @GetMapping("/inspect/all")
    public List<Map<String, Object>> inspectAll(
            @RequestParam(defaultValue = "false") boolean includeTop,
            @RequestParam(defaultValue = "10") int limit) {
        Set<Object> keys = waitingService.allKeys();
        if (keys == null || keys.isEmpty()) return List.of();

        List<Map<String, Object>> res = new ArrayList<>();
        int safe = Math.max(1, Math.min(limit, 200));
        for (Object k : keys) {
            String rk = Objects.toString(k, null);
            var r = waitingService.inspect(rk, includeTop ? safe : 0);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("key", r.key());
            m.put("enabled", r.enabled());
            m.put("capacity", r.capacity());
            m.put("occupiedCount", r.occupiedCount());
            m.put("queuedCount", r.queuedCount());
            if (includeTop) {
                m.put("occupyTop", r.occupyTop());
                m.put("queueTop", r.queueTop());
            }
            res.add(m);
        }
        return res;
    }

    // === util ===
    /** sid 파라미터가 비었으면 쿠키에서 'sid'를 꺼내고, 없으면 400 */
    private static String resolveSidOrThrow(HttpServletRequest req) {
        String fromCookie = null;
        Cookie[] cookies = req.getCookies();
        if (cookies != null) {
            for (Cookie c : cookies) {
                if ("sid".equals(c.getName())) {
                    fromCookie = c.getValue();
                    break;
                }
            }
        }
        if (!StringUtils.hasText(fromCookie)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "sid is required (param or sid cookie)");
        }
        return fromCookie;
    }
}
