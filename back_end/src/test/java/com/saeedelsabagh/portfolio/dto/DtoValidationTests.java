package com.saeedelsabagh.portfolio.dto;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class DtoValidationTests {
    private static final ValidatorFactory FACTORY = Validation.buildDefaultValidatorFactory();
    private static final Validator VALIDATOR = FACTORY.getValidator();

    @AfterAll
    static void closeFactory() {
        FACTORY.close();
    }

    @Test
    void checksProjectFieldsAndSizes() {
        var valid = new ProjectRequest("Portfolio", "portfolio-2", null, null, null, null,
                null, null, null, "https://example.com", null, null, true, 0);
        var invalid = new ProjectRequest("  ", "Invalid Slug", "x".repeat(501), null, null, null,
                null, null, null, "javascript:alert(1)", "x".repeat(256), null, false, -1);

        assertTrue(fields(valid).isEmpty());
        assertEquals(Set.of("title", "slug", "shortDescription", "liveUrl", "liveSiteReason", "displayOrder"), fields(invalid));
    }

    @Test
    void validatesLinksAndRejectsCredentialsMalformedHostsAndPorts() {
        for (String url : new String[]{"https://host.example/image.png", "http://localhost:8080/work",
                "https://[::1]:443/path"}) {
            assertTrue(fields(new SocialLinkRequest("GitHub", url)).isEmpty(), url);
        }
        for (String url : new String[]{"", "https://", "//example.com", "ftp://example.com",
                "https://user:pass@example.com", "https://example.com:99999", "https://example.com:",
                "https://bad_host.example", " https://example.com"}) {
            assertEquals(Set.of("url"), fields(new SocialLinkRequest("GitHub", url)), url);
        }
    }

    @Test
    void checksRequiredRelationshipsAndDisplayOrder() {
        assertEquals(Set.of("projectId", "imageUrl", "displayOrder"),
                fields(new ProjectImageRequest(null, null, null, -1)));
        assertEquals(Set.of("projectId", "skillId"), fields(new ProjectSkillRequest(0L, -1L)));
        assertTrue(fields(new ProjectSkillRequest(1L, 2L)).isEmpty());
        assertEquals(Set.of("name"), fields(new SkillRequest(" ")));
    }

    @Test
    void validatesEmailAndDoesNotExposePasswordsInLogs() {
        assertEquals(Set.of("email", "password"), fields(new AdminLoginRequest("bad-email", " ")));
        var login = new AdminLoginRequest("admin@example.com", "secret-value");
        assertTrue(fields(login).isEmpty());
        assertFalse(login.toString().contains(login.password()));
        assertEquals(Set.of("email"), fields(new ProfileRequest(null, null, null, null, "",
                null, null, null, null)));
    }

    private static Set<String> fields(Object dto) {
        return VALIDATOR.validate(dto).stream()
                .map(violation -> violation.getPropertyPath().toString())
                .collect(Collectors.toSet());
    }
}
