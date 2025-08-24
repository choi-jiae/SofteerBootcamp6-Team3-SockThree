package com.seniclass.server.domain.teacher.service;

import com.seniclass.server.domain.auth.service.AuthContext;
import com.seniclass.server.domain.aws.service.S3Service;
import com.seniclass.server.domain.teacher.domain.Career;
import com.seniclass.server.domain.teacher.domain.Teacher;
import com.seniclass.server.domain.teacher.dto.response.CareerResponse;
import com.seniclass.server.domain.teacher.dto.response.TeacherInfoResponse;
import com.seniclass.server.domain.teacher.exception.errorcode.TeacherErrorCode;
import com.seniclass.server.domain.teacher.repository.CareerRepository;
import com.seniclass.server.domain.teacher.repository.TeacherRepository;
import com.seniclass.server.global.exception.CommonException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TeacherServiceImpl implements TeacherService {

    private final TeacherRepository teacherRepository;
    private final CareerRepository careerRepository;
    private final S3Service s3Service;

    @Override
    public TeacherInfoResponse getCurrentTeacherInfo() {
        Long currentUserId = AuthContext.getCurrentUserId();
        Teacher teacher =
                teacherRepository
                        .findById(currentUserId)
                        .orElseThrow(() -> new CommonException(TeacherErrorCode.TEACHER_NOT_FOUND));

        // 경력 목록 조회
        List<Career> careers = careerRepository.findAllByTeacherId(teacher.getId());
        List<CareerResponse> careerResponses =
                careers.stream()
                        .map(
                                career ->
                                        new CareerResponse(
                                                career.getId(), career.getName(), career.getType()))
                        .toList();

        // 프로필 이미지 URL 생성
        String imagePresignedURL = s3Service.generatePresignedUrl(teacher.getImageKey());

        return new TeacherInfoResponse(
                teacher.getId(),
                teacher.getName(),
                teacher.getEmail(),
                teacher.getAge(),
                teacher.getGender(),
                teacher.getInstruction(),
                imagePresignedURL,
                careerResponses);
    }
}
