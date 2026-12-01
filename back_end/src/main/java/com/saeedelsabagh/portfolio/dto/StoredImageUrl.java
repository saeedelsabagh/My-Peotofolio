package com.saeedelsabagh.portfolio.dto;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.Documented;
import java.lang.annotation.Retention;
import java.lang.annotation.Target;

import static java.lang.annotation.ElementType.*;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

@Documented
@Constraint(validatedBy = StoredImageUrlValidator.class)
@Target({FIELD, METHOD, PARAMETER, RECORD_COMPONENT, TYPE_USE})
@Retention(RUNTIME)
public @interface StoredImageUrl {
    String message() default "must be an HTTP or HTTPS URL or a valid uploaded image path";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
