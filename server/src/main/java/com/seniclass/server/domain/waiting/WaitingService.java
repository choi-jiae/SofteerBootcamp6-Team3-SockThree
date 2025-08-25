package com.seniclass.server.domain.waiting;

import java.time.Instant;
import java.util.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.HashOperations;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class WaitingService {

    // ---- Redis Keys ---------------------------------------------------------
    private final String KEY_CFG = "wait:%s:config";
    private final String KEY_IDX = "wait:keys"; // 모든 요청키(Set)

    // 대기 큐: 등록순/하트비트 분리
    private final String KEY_QUE_ORD = "wait:%s:queue:ord"; // score = 최초 등록 시각 (불변)
    private final String KEY_QUE_HB = "wait:%s:queue:hb"; // score = 마지막 하트비트 시각

    // 점유: 하트비트 전용
    private final String KEY_OCC_HB = "wait:%s:occupy:hb"; // score = 마지막 하트비트 시각

    private final long HB_TIMEOUT_SEC = 60L;

    private final RedisTemplate<String, Object> redis;

    // ---- DTO ---------------------------------------------------------------
    public static record Status(int capacity, long occupied, Long myQueuePos) {}

    public static record QueueEntry(
            String sid, long lastHeartbeatEpochSec, long ageSec, Long position) {}

    public static record InspectResult(
            String key,
            boolean enabled,
            int capacity,
            long occupiedCount,
            long queuedCount,
            List<QueueEntry> occupyTop,
            List<QueueEntry> queueTop) {}

    // ---- Config -------------------------------------------------------------
    public void upsertConfig(String requestKey, boolean enabled, int capacity) {
        String k = KEY_CFG.formatted(requestKey);
        HashOperations<String, Object, Object> h = redis.opsForHash();
        h.put(k, "enabled", enabled ? "1" : "0");
        h.put(k, "capacity", String.valueOf(capacity));
        // 인덱스에 요청키 추가
        redis.opsForSet().add(KEY_IDX, requestKey);
        log.info(
                "[WAIT] config upsert key={} enabled={} capacity={}",
                requestKey,
                enabled,
                capacity);
    }

    public Map<Object, Object> getConfig(String requestKey) {
        return redis.opsForHash().entries(KEY_CFG.formatted(requestKey));
    }

    private boolean isEnabled(String requestKey) {
        Object v = redis.opsForHash().get(KEY_CFG.formatted(requestKey), "enabled");
        return "1".equals(Objects.toString(v, "0"));
    }

    private int capacityOf(String requestKey) {
        Object v = redis.opsForHash().get(KEY_CFG.formatted(requestKey), "capacity");
        return Integer.parseInt(Objects.toString(v, "0"));
    }

    // ---- Cleanup (만료 청소) -----------------------------------------------
    public void cleanupExpired(String requestKey, long now) {
        long expired = now - HB_TIMEOUT_SEC;

        // 큐 만료자: queue:hb에서 찾고, ord/hb 동시 삭제
        Set<Object> expiredQueue =
                redis.opsForZSet()
                        .rangeByScore(KEY_QUE_HB.formatted(requestKey), Long.MIN_VALUE, expired);
        if (expiredQueue != null && !expiredQueue.isEmpty()) {
            for (Object v : expiredQueue) {
                String sid = Objects.toString(v, null);
                redis.opsForZSet().remove(KEY_QUE_HB.formatted(requestKey), sid);
                redis.opsForZSet().remove(KEY_QUE_ORD.formatted(requestKey), sid);
            }
            log.info("[WAIT] cleanup queue key={} removed={}", requestKey, expiredQueue.size());
        }

        // 점유 만료자: occupy:hb에서 삭제
        Set<Object> expiredOcc =
                redis.opsForZSet()
                        .rangeByScore(KEY_OCC_HB.formatted(requestKey), Long.MIN_VALUE, expired);
        if (expiredOcc != null && !expiredOcc.isEmpty()) {
            for (Object v : expiredOcc) {
                String sid = Objects.toString(v, null);
                redis.opsForZSet().remove(KEY_OCC_HB.formatted(requestKey), sid);
            }
            log.info("[WAIT] cleanup occupy key={} removed={}", requestKey, expiredOcc.size());
        }
    }

    // ---- Core Decisions ----------------------------------------------------
    /** 이미 점유 중인지 (occupy:hb 기준) */
    public boolean isAlreadyOccupied(String requestKey, String sid) {
        return redis.opsForZSet().score(KEY_OCC_HB.formatted(requestKey), sid) != null;
    }

    /** 점유 가능 여부 확인 + 반영 (등록/승격의 초입) */
    public boolean tryOccupyOrQueue(String requestKey, String sid) {
        long now = Instant.now().getEpochSecond();
        cleanupExpired(requestKey, now);

        if (!isEnabled(requestKey)) return true;

        // 이미 점유면 통과
        if (isAlreadyOccupied(requestKey, sid)) {
            return true;
        }

        int cap = capacityOf(requestKey);
        long occ =
                Optional.ofNullable(redis.opsForZSet().zCard(KEY_OCC_HB.formatted(requestKey)))
                        .orElse(0L);

        if (occ < cap) {
            // 점유 등록 + 큐 흔적 제거
            redis.opsForZSet().add(KEY_OCC_HB.formatted(requestKey), sid, now);
            redis.opsForZSet().remove(KEY_QUE_ORD.formatted(requestKey), sid);
            redis.opsForZSet().remove(KEY_QUE_HB.formatted(requestKey), sid);
            log.info("[WAIT] occupy key={} sid={} occupied={}/{}", requestKey, sid, occ + 1, cap);
            return true;
        } else {
            // 큐 등록: ord는 최초만 기록, hb는 항상 갱신
            if (redis.opsForZSet().score(KEY_QUE_ORD.formatted(requestKey), sid) == null) {
                redis.opsForZSet()
                        .add(KEY_QUE_ORD.formatted(requestKey), sid, now); // 최초 등록 시각 (불변)
            }
            redis.opsForZSet().add(KEY_QUE_HB.formatted(requestKey), sid, now); // 마지막 하트비트 갱신
            long pos = queuePosition(requestKey, sid);
            log.info(
                    "[WAIT] queued key={} sid={} pos={} occupied={}/{}",
                    requestKey,
                    sid,
                    pos,
                    occ,
                    cap);
            return false;
        }
    }

    // ---- Heartbeats --------------------------------------------------------
    /** 대기 하트비트 (입장 승격 포함) */
    public Map<String, Object> heartbeatQueue(String requestKey, String sid) {
        long now = Instant.now().getEpochSecond();
        cleanupExpired(requestKey, now);

        Map<String, Object> res = new HashMap<>();

        // 이미 점유면 큐 흔적 제거 후 ENTER
        if (isAlreadyOccupied(requestKey, sid)) {
            redis.opsForZSet().remove(KEY_QUE_ORD.formatted(requestKey), sid);
            redis.opsForZSet().remove(KEY_QUE_HB.formatted(requestKey), sid);
            res.put("status", "ENTER");
            return res;
        }

        int cap = capacityOf(requestKey);
        long occ =
                Optional.ofNullable(redis.opsForZSet().zCard(KEY_OCC_HB.formatted(requestKey)))
                        .orElse(0L);

        if (occ < cap) {
            // 맨 앞이 본인인지 (등록순 기준)
            Set<Object> first = redis.opsForZSet().range(KEY_QUE_ORD.formatted(requestKey), 0, 0);
            if (first != null && first.contains(sid)) {
                // 승격: 큐 제거 후 점유 등록
                redis.opsForZSet().remove(KEY_QUE_ORD.formatted(requestKey), sid);
                redis.opsForZSet().remove(KEY_QUE_HB.formatted(requestKey), sid);
                redis.opsForZSet().add(KEY_OCC_HB.formatted(requestKey), sid, now);
                res.put("status", "ENTER");
                log.info("[WAIT] promote key={} sid={} -> OCCUPY", requestKey, sid);
                return res;
            }
        }

        // keepalive: 큐에 존재할 때만 hb 갱신 (ord는 절대 갱신 금지)
        if (redis.opsForZSet().score(KEY_QUE_ORD.formatted(requestKey), sid) != null) {
            redis.opsForZSet().add(KEY_QUE_HB.formatted(requestKey), sid, now);
        }

        res.put("status", "WAIT");
        res.put("position", queuePosition(requestKey, sid)); // 등록순 기준
        res.put("capacity", cap);
        res.put("occupied", occ);
        return res;
    }

    /** 점유 하트비트 */
    public void heartbeatOccupy(String requestKey, String sid) {
        long now = Instant.now().getEpochSecond();
        cleanupExpired(requestKey, now);

        // 이미 점유 중일 때만 갱신 (없으면 무시)
        Double score = redis.opsForZSet().score(KEY_OCC_HB.formatted(requestKey), sid);
        if (score != null) {
            redis.opsForZSet().add(KEY_OCC_HB.formatted(requestKey), sid, now);
            log.info("[WAIT] hb-occupy key={} sid={}", requestKey, sid);
        } else {
            log.info("[WAIT] hb-occupy IGNORED (not occupied) key={} sid={}", requestKey, sid);
        }
    }

    /** 명시적 해제 (페이지 이탈 훅 등에서 호출 가능) */
    public void release(String requestKey, String sid) {
        redis.opsForZSet().remove(KEY_OCC_HB.formatted(requestKey), sid);
        redis.opsForZSet().remove(KEY_QUE_ORD.formatted(requestKey), sid);
        redis.opsForZSet().remove(KEY_QUE_HB.formatted(requestKey), sid);
        log.info("[WAIT] release key={} sid={}", requestKey, sid);
    }

    // ---- Status / Inspect --------------------------------------------------
    public Status status(String requestKey, String sid) {
        long now = Instant.now().getEpochSecond();
        cleanupExpired(requestKey, now);

        int cap = capacityOf(requestKey);
        long occ =
                Optional.ofNullable(redis.opsForZSet().zCard(KEY_OCC_HB.formatted(requestKey)))
                        .orElse(0L);
        Long pos = queuePosition(requestKey, sid); // 등록순 기준
        return new Status(cap, occ, pos);
    }

    private Long queuePosition(String requestKey, String sid) {
        Long rank = redis.opsForZSet().rank(KEY_QUE_ORD.formatted(requestKey), sid);
        return (rank == null) ? null : rank + 1;
    }

    public Set<Object> allKeys() {
        return redis.opsForSet().members(KEY_IDX);
    }

    public InspectResult inspect(String requestKey, int limit) {
        long now = Instant.now().getEpochSecond();
        cleanupExpired(requestKey, now);

        boolean enabled = isEnabled(requestKey);
        int capacity = capacityOf(requestKey);
        Long occCount = redis.opsForZSet().zCard(KEY_OCC_HB.formatted(requestKey));
        Long queCount = redis.opsForZSet().zCard(KEY_QUE_ORD.formatted(requestKey));

        List<QueueEntry> occupyTop = readOccupyTop(requestKey, 0, limit - 1, now);
        List<QueueEntry> queueTop = readQueueTop(requestKey, 0, limit - 1, now);

        return new InspectResult(
                requestKey,
                enabled,
                capacity,
                occCount == null ? 0 : occCount,
                queCount == null ? 0 : queCount,
                occupyTop,
                queueTop);
    }

    /** 점유 리스트: OCC_HB에서 점수=마지막 하트비트를 그대로 사용 */
    private List<QueueEntry> readOccupyTop(String requestKey, long start, long end, long now) {
        String key = KEY_OCC_HB.formatted(requestKey);
        Set<ZSetOperations.TypedTuple<Object>> tuples =
                redis.opsForZSet().rangeWithScores(key, start, end);
        if (tuples == null || tuples.isEmpty()) return List.of();
        List<QueueEntry> list = new ArrayList<>(tuples.size());
        for (ZSetOperations.TypedTuple<Object> t : tuples) {
            String sid = Objects.toString(t.getValue(), null);
            long hb = (t.getScore() == null) ? 0L : t.getScore().longValue();
            long age = Math.max(0, now - hb);
            list.add(new QueueEntry(sid, hb, age, null));
        }
        return list;
    }

    /** 대기 리스트: 순서는 QUE_ORD로 뽑고, hb는 QUE_HB에서 따로 조회 */
    private List<QueueEntry> readQueueTop(String requestKey, long start, long end, long now) {
        String ordKey = KEY_QUE_ORD.formatted(requestKey);
        String hbKey = KEY_QUE_HB.formatted(requestKey);

        Set<Object> ord = redis.opsForZSet().range(ordKey, start, end);
        if (ord == null || ord.isEmpty()) return List.of();

        List<QueueEntry> list = new ArrayList<>(ord.size());
        long idx = start;
        for (Object v : ord) {
            String sid = Objects.toString(v, null);
            // 마지막 하트비트 (없으면 0)
            Double s = redis.opsForZSet().score(hbKey, sid);
            long hb = (s == null) ? 0L : s.longValue();
            long age = (hb == 0L) ? 0L : Math.max(0, now - hb);
            list.add(new QueueEntry(sid, hb, age, idx + 1)); // 표시용 순번
            idx++;
        }
        return list;
    }
}
