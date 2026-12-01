package com.saeedelsabagh.portfolio.controller;

import com.saeedelsabagh.portfolio.service.SiteContentStore;
import java.io.IOException;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;

@RestController
@RequiredArgsConstructor
public class SiteContentController {
    private final SiteContentStore content;

    @GetMapping("/api/site-content")
    public JsonNode get() throws IOException {
        return content.read();
    }

    @PutMapping("/api/admin/site-content")
    public JsonNode save(@RequestBody JsonNode body) throws IOException {
        return content.save(body);
    }

    @PostMapping(path = "/api/admin/site-content/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        return Map.of("url", content.upload(file));
    }

    @GetMapping("/uploads/site/{name}")
    public ResponseEntity<Resource> image(@PathVariable String name) {
        return ProjectImageController.imageResponse(content.image(name));
    }
}