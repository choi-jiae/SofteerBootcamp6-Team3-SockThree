package com.seniclass.server.domain.waiting;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class SidCookieFilter implements Filter {
    private static final String SID = "sid";

    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest r = (HttpServletRequest) req;
        HttpServletResponse w = (HttpServletResponse) res;

        String sid = null;
        if (r.getCookies() != null) {
            for (Cookie c : r.getCookies()) {
                if (SID.equals(c.getName())) {
                    sid = c.getValue();
                    break;
                }
            }
        }
        if (sid == null || sid.isBlank()) {
            sid = UUID.randomUUID().toString().replace("-", "");

            // 7일(초)
            int maxAge = 60 * 60 * 24 * 7;

            String setCookie =
                    new StringBuilder()
                            .append(SID)
                            .append("=")
                            .append(sid)
                            .append("; Path=/")
                            .append("; Max-Age=")
                            .append(maxAge)
                            .append("; HttpOnly")
                            .append("; Secure")
                            .append("; SameSite=None")
                            .append("; Domain=.senicle.com")
                            .toString();

            w.addHeader("Set-Cookie", setCookie);
        }
        chain.doFilter(req, res);
    }
}
