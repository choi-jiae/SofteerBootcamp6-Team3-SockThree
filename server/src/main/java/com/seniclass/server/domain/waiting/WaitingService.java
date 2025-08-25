package com.seniclass.server.domain.waiting;

import java.time.Instant;
import java.util.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.*;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class WaitingService {

    private final String KEY_CFG = "wait:%s:config";
    private final String KEY_OCC = "wait:%s:occupy";
    private final String KEY_QUE = "wait:%s:queue";
    private final String KEY_IDX = "wait:keys"; // 모든 요청키 모음 (Set)

    private final long HB_TIMEOUT_SEC = 60L;

    private final RedisTemplate<String, Object> redis;

    public static record Status(int capacity, long occupied, Long myQueuePos) {}

    // 설정
    public void upsertConfig(String requestKey, boolean enabled, int capacity) {
        String k = KEY_CFG.formatted(requestKey);
        HashOperations<String, Object, Object> h = redis.opsForHash();
        h.put(k, "enabled", enabled ? "1" : "0");
        h.put(k, "capacity", String.valueOf(capacity));

        // 🔹 인덱스 세트에 요청키 등록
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

    // 만료 청소
    public void cleanupExpired(String requestKey, long now) {
        ZSetOperations<String, Object> z = redis.opsForZSet();
        long expired = now - HB_TIMEOUT_SEC;
        Long a = z.removeRangeByScore(KEY_OCC.formatted(requestKey), Long.MIN_VALUE, expired);
        Long b = z.removeRangeByScore(KEY_QUE.formatted(requestKey), Long.MIN_VALUE, expired);
        if ((a != null && a > 0) || (b != null && b > 0)) {
            log.info("[WAIT] cleanup key={} removed occupy={} queue={}", requestKey, a, b);
        }
    }

    // 점유 가능 여부 확인 + 반영
    public boolean tryOccupyOrQueue(String requestKey, String sid) {
        long now = Instant.now().getEpochSecond();
        cleanupExpired(requestKey, now);

        if (!isEnabled(requestKey)) return true; // 대기 OFF면 통과

        int cap = capacityOf(requestKey);
        long occ =
                Optional.ofNullable(redis.opsForZSet().zCard(KEY_OCC.formatted(requestKey)))
                        .orElse(0L);
        if (occ < cap) {
            // 점유
            redis.opsForZSet().add(KEY_OCC.formatted(requestKey), sid, now);
            // 혹시 큐에 있던 흔적 제거
            redis.opsForZSet().remove(KEY_QUE.formatted(requestKey), sid);
            log.info("[WAIT] occupy key={} sid={} occupied={}/{}", requestKey, sid, occ + 1, cap);
            return true;
        } else {
            // 대기 등록(이미 있으면 score만 보존)
            Boolean existed =
                    redis.opsForZSet().addIfAbsent(KEY_QUE.formatted(requestKey), sid, now);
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

    public Status status(String requestKey, String sid) {
        long now = Instant.now().getEpochSecond();
        cleanupExpired(requestKey, now);

        int cap = capacityOf(requestKey);
        long occ =
                Optional.ofNullable(redis.opsForZSet().zCard(KEY_OCC.formatted(requestKey)))
                        .orElse(0L);
        Long pos = queuePosition(requestKey, sid);
        return new Status(cap, occ, pos);
    }

    private Long queuePosition(String requestKey, String sid) {
        Long rank = redis.opsForZSet().rank(KEY_QUE.formatted(requestKey), sid);
        return (rank == null) ? null : rank + 1;
    }

    // 하트비트 - 대기(입장 승격 포함)
    public Map<String, Object> heartbeatQueue(String requestKey, String sid) {
        long now = Instant.now().getEpochSecond();
        cleanupExpired(requestKey, now);

        int cap = capacityOf(requestKey);
        long occ =
                Optional.ofNullable(redis.opsForZSet().zCard(KEY_OCC.formatted(requestKey)))
                        .orElse(0L);

        Map<String, Object> res = new HashMap<>();
        if (occ < cap) {
            // 맨앞이 본인인지 확인
            Set<Object> first = redis.opsForZSet().range(KEY_QUE.formatted(requestKey), 0, 0);
            if (first != null && first.contains(sid)) {
                // 승격
                redis.opsForZSet().remove(KEY_QUE.formatted(requestKey), sid);
                redis.opsForZSet().add(KEY_OCC.formatted(requestKey), sid, now);
                res.put("status", "ENTER");
                log.info("[WAIT] promote key={} sid={} -> OCCUPY", requestKey, sid);
                return res;
            }
        }
        // keepalive
        redis.opsForZSet().add(KEY_QUE.formatted(requestKey), sid, now);
        res.put("status", "WAIT");
        res.put("position", queuePosition(requestKey, sid));
        res.put("capacity", cap);
        res.put("occupied", occ);
        return res;
    }

    // 하트비트 - 점유 유지
    public void heartbeatOccupy(String requestKey, String sid) {
        long now = Instant.now().getEpochSecond();
        cleanupExpired(requestKey, now);
        redis.opsForZSet().add(KEY_OCC.formatted(requestKey), sid, now);
        log.debug("[WAIT] hb-occupy key={} sid={}", requestKey, sid);
    }

    // 명시적 해제(선택, 페이지 이탈 훅에서 호출할 수 있음)
    public void release(String requestKey, String sid) {
        redis.opsForZSet().remove(KEY_OCC.formatted(requestKey), sid);
        redis.opsForZSet().remove(KEY_QUE.formatted(requestKey), sid);
        log.info("[WAIT] release key={} sid={}", requestKey, sid);
    }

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

    public Set<Object> allKeys() {
        return redis.opsForSet().members(KEY_IDX);
    }

    public InspectResult inspect(String requestKey, int limit) {
        long now = Instant.now().getEpochSecond();
        cleanupExpired(requestKey, now);

        boolean enabled = isEnabled(requestKey);
        int capacity = capacityOf(requestKey);
        Long occCount = redis.opsForZSet().zCard(KEY_OCC.formatted(requestKey));
        Long queCount = redis.opsForZSet().zCard(KEY_QUE.formatted(requestKey));

        List<QueueEntry> occupyTop =
                readZSetWithScores(KEY_OCC.formatted(requestKey), 0, limit - 1, now, false);
        List<QueueEntry> queueTop =
                readZSetWithScores(KEY_QUE.formatted(requestKey), 0, limit - 1, now, true);

        return new InspectResult(
                requestKey,
                enabled,
                capacity,
                occCount == null ? 0 : occCount,
                queCount == null ? 0 : queCount,
                occupyTop,
                queueTop);
    }

    private List<QueueEntry> readZSetWithScores(
            String key, long start, long end, long now, boolean includeRank) {
        Set<ZSetOperations.TypedTuple<Object>> tuples =
                redis.opsForZSet().rangeWithScores(key, start, end);
        if (tuples == null || tuples.isEmpty()) return List.of();

        List<QueueEntry> list = new ArrayList<>(tuples.size());
        // rank 계산이 필요하면 한 번 더 rank 조회 (간단성을 위해 개별 호출)
        for (ZSetOperations.TypedTuple<Object> t : tuples) {
            String sid = Objects.toString(t.getValue(), null);
            long score = (t.getScore() == null) ? 0L : t.getScore().longValue();
            long age = Math.max(0, now - score);
            Long pos = null;
            if (includeRank && sid != null) {
                Long r = redis.opsForZSet().rank(key, sid);
                pos = (r == null) ? null : (r + 1);
            }
            list.add(new QueueEntry(sid, score, age, pos));
        }
        return list;
    }

    public boolean isAlreadyOccupied(String requestKey, String sid) {
        return redis.opsForZSet().score(KEY_OCC.formatted(requestKey), sid) != null;
    }
}
