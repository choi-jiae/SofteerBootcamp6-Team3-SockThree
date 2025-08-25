package com.seniclass.server.domain.waiting;

import jakarta.servlet.http.*;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Slf4j
@Component
@RequiredArgsConstructor
public class WaitingInterceptor implements HandlerInterceptor {

    private final WaitingService waitingService;

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler)
            throws Exception {
        String method = req.getMethod();
        String path = req.getRequestURI(); // “실경로 그대로”
        String key = method + ":" + path;

        String sid = resolveSid(req);
        if (sid == null) return true; // 필터가 이미 생성하지만, 혹시 모를 케이스

        if (waitingService.isAlreadyOccupied(key, sid)) {
            log.debug("[WAIT] already-occupied bypass key={} sid={}", key, sid);
            return true;
        }

        boolean proceed = waitingService.tryOccupyOrQueue(key, sid);
        if (proceed) {
            log.debug("[WAIT] pass key={} sid={}", key, sid);
            return true;
        } else {
            String qs = req.getQueryString();
            String returnTo = req.getRequestURI() + (qs != null && !qs.isBlank() ? "?" + qs : "");
            returnTo = returnTo.replace("lectures", "course");

            String redirect =
                    "/waiting.html?key="
                            + url(key)
                            + "&sid="
                            + url(sid)
                            + "&returnTo="
                            + url(returnTo);

            log.debug("[");
            res.sendRedirect(redirect);
            return false;
        }
    }

    private static String resolveSid(HttpServletRequest r) {
        if (r.getCookies() == null) return null;
        for (Cookie c : r.getCookies()) {
            if ("sid".equals(c.getName())) return c.getValue();
        }
        return null;
    }

    private static String url(String s) {
        return URLEncoder.encode(s, StandardCharsets.UTF_8);
    }
}
