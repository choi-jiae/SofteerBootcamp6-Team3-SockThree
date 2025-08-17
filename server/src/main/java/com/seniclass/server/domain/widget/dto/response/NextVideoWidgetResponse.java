package com.seniclass.server.domain.widget.dto.response;

public record NextVideoWidgetResponse(
        Long nextVideoId,
        // TODO : video instruction 만들면 대체
        String nextVideoTitle) {}
