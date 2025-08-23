package com.seniclass.server.domain.student.domain;

import com.seniclass.server.domain.common.model.BaseTimeEntity;
import com.seniclass.server.domain.lecture.domain.Lecture;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LectureQna extends BaseTimeEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lecture_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Lecture lecture;

    @Column(nullable = false)
    private String questionTitle;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String questionContent;

    @Column(columnDefinition = "TEXT")
    private String answer;

    private LocalDateTime answeredAt;

    @Builder(access = AccessLevel.PRIVATE)
    private LectureQna(
            Student student,
            Lecture lecture,
            String questionTitle,
            String questionContent,
            String answer,
            LocalDateTime answeredAt) {
        this.student = student;
        this.lecture = lecture;
        this.questionTitle = questionTitle;
        this.questionContent = questionContent;
        this.answer = answer;
        this.answeredAt = answeredAt;
    }

    public static LectureQna createLectureQna(
            Student student, Lecture lecture, String questionTitle, String questionContent) {
        return LectureQna.builder()
                .student(student)
                .lecture(lecture)
                .questionTitle(questionTitle)
                .questionContent(questionContent)
                .build();
    }

    public void updateQuestion(String questionTitle, String questionContent) {
        this.questionTitle = questionTitle;
        this.questionContent = questionContent;
    }

    public void updateAnswer(String answer) {
        this.answer = answer;
        this.answeredAt = LocalDateTime.now();
    }
}
