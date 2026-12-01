package com.saeedelsabagh.portfolio.dto;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import java.util.regex.Pattern;

public final class StoredImageUrlValidator implements ConstraintValidator<StoredImageUrl, String> {
    private static final Pattern UPLOADED_IMAGE = Pattern.compile(
            "/uploads/(?:profile|projects)/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\\.(?:jpg|png|webp)");
    private final HttpUrlValidator httpUrls = new HttpUrlValidator();

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        return value == null || UPLOADED_IMAGE.matcher(value).matches() || httpUrls.isValid(value, context);
    }
}
