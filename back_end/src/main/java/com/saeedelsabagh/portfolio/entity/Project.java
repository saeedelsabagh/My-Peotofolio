package com.saeedelsabagh.portfolio.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "projects")
@Getter
@Setter
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(length = 500)
    private String shortDescription;

    @Column(columnDefinition = "LONGTEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String challenge;

    @Column(columnDefinition = "LONGTEXT")
    private String solution;

    @Column(columnDefinition = "LONGTEXT")
    private String architecture;

    private String role;

    private String projectType;

    private String liveUrl;

    private String liveSiteReason;

    private String coverImageUrl;

    private boolean featured = false;

    private Integer displayOrder;
}
