package com.seniclass.server.domain.waiting;

import jakarta.servlet.http.*;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Slf4j
@Component
@RequiredArgsConstructor
public class WaitingInterceptor implements HandlerInterceptor {

    private static final String FRONT_DOMAIN = "https://www.senicle.com";
    private static final String BACKEND_DOMAIN = "https://api.senicle.com";

    private final WaitingService waitingService;

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler)
            throws Exception {
        String method = req.getMethod();
        String path = req.getRequestURI(); // “실경로 그대로”
        String key = method + ":" + path;

        if ("OPTIONS".equalsIgnoreCase(req.getMethod())) return true;

        String sid = resolveSid(req);
        if (sid == null) return true; // 필터가 이미 생성하지만, 혹시 모를 케이스

        if (waitingService.isAlreadyOccupied(key, sid)) {
            log.info("[WAIT] already-occupied bypass key={} sid={}", key, sid);
            return true;
        }

        boolean proceed = waitingService.tryOccupyOrQueue(key, sid);
        if (proceed) {
            log.info("[WAIT] pass key={} sid={}", key, sid);
            return true;
        } else {
            String qs = req.getQueryString();
            String returnTo =
                    FRONT_DOMAIN
                            + req.getRequestURI()
                            + (qs != null && !qs.isBlank() ? "?" + qs : "");
            returnTo = returnTo.replace("lectures", "course");

            String redirect =
                    BACKEND_DOMAIN
                            + "/waiting.html?key="
                            + url(key)
                            + "&sid="
                            + url(sid)
                            + "&returnTo="
                            + url(returnTo);

            res.addHeader(HttpHeaders.ACCESS_CONTROL_EXPOSE_HEADERS, "Location");
            res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
            res.setHeader("Pragma", "no-cache");
            res.setDateHeader("Expires", 0);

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
