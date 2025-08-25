package com.seniclass.server.domain.auth.service;

import com.seniclass.server.domain.waiting.WaitingInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class AuthWebConfig implements WebMvcConfigurer {

    private final AuthInterceptor authInterceptor;
    private final WaitingInterceptor waitingInterceptor;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor)
                .order(0)
                .addPathPatterns("/**")
                .excludePathPatterns(
                        "/auth/login",
                        "/auth/refresh",
                        "/health",
                        "/docs/**",
                        "/swagger-ui/**",
                        "/v3/api-docs/**",
                        "/lectures/*/chapters/*/video/*/finalize"); // Lambda에서 호출하는 동영상 분할 완료 API

        registry.addInterceptor(waitingInterceptor)
                .order(1)
                .addPathPatterns("/**")
                // 대기 페이지/하트비트/관리 API는 예외
                .excludePathPatterns("/waiting.html", "/wait/**");
    }
}
