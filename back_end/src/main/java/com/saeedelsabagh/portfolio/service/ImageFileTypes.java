package com.saeedelsabagh.portfolio.service;

import java.io.IOException;
import java.util.regex.Pattern;
import org.springframework.web.multipart.MultipartFile;

final class ImageFileTypes {
    static final Pattern UPLOADED_FILE_NAME = Pattern.compile(
            "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\\.(?:jpg|png|webp)");

    private ImageFileTypes() {}

    static String extension(MultipartFile file) throws IOException {
        try (var input = file.getInputStream()) {
            byte[] bytes = input.readNBytes(12);
            if (bytes.length >= 3 && (bytes[0] & 0xff) == 0xff
                    && (bytes[1] & 0xff) == 0xd8 && (bytes[2] & 0xff) == 0xff) return ".jpg";

            if (bytes.length >= 8 && (bytes[0] & 0xff) == 0x89 && bytes[1] == 'P'
                    && bytes[2] == 'N' && bytes[3] == 'G' && bytes[4] == 13
                    && bytes[5] == 10 && bytes[6] == 26 && bytes[7] == 10) return ".png";

            if (bytes.length >= 12 && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F'
                    && bytes[3] == 'F' && bytes[8] == 'W' && bytes[9] == 'E'
                    && bytes[10] == 'B' && bytes[11] == 'P') return ".webp";
        }
        throw new IllegalArgumentException("Invalid image content");
    }
}
