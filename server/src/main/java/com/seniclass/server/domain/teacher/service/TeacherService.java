package com.seniclass.server.domain.teacher.service;

import com.seniclass.server.domain.teacher.dto.response.TeacherInfoResponse;

public interface TeacherService {

    /** 현재 로그인한 강사의 정보를 조회합니다. */
    TeacherInfoResponse getCurrentTeacherInfo();
}
