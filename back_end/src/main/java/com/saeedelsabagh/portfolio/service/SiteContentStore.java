package com.saeedelsabagh.portfolio.service;

import jakarta.persistence.EntityNotFoundException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

@Service
public class SiteContentStore {
    private final ObjectMapper mapper;
    private final Path directory;

    public SiteContentStore(ObjectMapper mapper, @Value("${portfolio.content.directory:uploads/site}") String directory) {
        this.mapper = mapper;
        this.directory = Path.of(directory).toAbsolutePath().normalize();
    }

    public JsonNode read() throws IOException {
        Path file = directory.resolve("content.json");
        return Files.exists(file) ? mapper.readTree(Files.readString(file)) : mapper.createObjectNode();
    }

    public synchronized JsonNode save(JsonNode content) throws IOException {
        if (content == null || !content.isObject()) throw new IllegalArgumentException("Site content must be an object");
        ObjectNode merged = (ObjectNode) read();
        merged.setAll((ObjectNode) content);
        Files.createDirectories(directory);
        Path temporary = Files.createTempFile(directory, "content-", ".tmp");
        try {
            Files.writeString(temporary, mapper.writeValueAsString(merged));
            Files.move(temporary, directory.resolve("content.json"), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temporary);
        }
        return merged;
    }

    public String upload(MultipartFile file) throws IOException {
        if (file.isEmpty()) throw new IllegalArgumentException("Image is required");
        String name = UUID.randomUUID() + ImageFileTypes.extension(file);
        Files.createDirectories(directory);
        Path temporary = Files.createTempFile(directory, "image-", ".tmp");
        try {
            file.transferTo(temporary);
            Files.move(temporary, directory.resolve(name), StandardCopyOption.ATOMIC_MOVE);
        } finally {
            Files.deleteIfExists(temporary);
        }
        return "/uploads/site/" + name;
    }

    public Path image(String name) {
        if (!ImageFileTypes.UPLOADED_FILE_NAME.matcher(name).matches()
                || !Files.isRegularFile(directory.resolve(name), LinkOption.NOFOLLOW_LINKS)) {
            throw new EntityNotFoundException("Image not found");
        }
        return directory.resolve(name);
    }
}