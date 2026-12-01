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
@Table(name = "profile")
@Getter
@Setter
public class Profile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fullName;

    private String headline;

    @Column(columnDefinition = "TEXT")
    private String introduction;

    @Column(columnDefinition = "LONGTEXT")
    private String about;

    private String email;

    private String location;

    private String profileImageUrl;

    private String resumeUrl;

    private boolean availableForWork = true;
}
