package com.saeedelsabagh.portfolio.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
public class ContactMessageController {
    private final JdbcTemplate database;

    public ContactMessageController(JdbcTemplate database) {
        this.database = database;
    }

    @PostMapping("/api/contact-messages")
    public ResponseEntity<Void> submit(@Valid @RequestBody Submission submission) {
        database.update("INSERT INTO contact_messages (sender_name, phone, message) VALUES (?, ?, ?)",
                submission.name().strip(), submission.phone(), submission.message().strip());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/admin/contact-messages")
    public ResponseEntity<List<Message>> inbox() {
        var messages = database.query(
                "SELECT id, sender_name, phone, message, created_at FROM contact_messages ORDER BY id DESC",
                (row, index) -> new Message(row.getLong("id"), row.getString("sender_name"),
                        row.getString("phone"), row.getString("message"), row.getTimestamp("created_at").toInstant()));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(messages);
    }

    @DeleteMapping("/api/admin/contact-messages/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        database.update("DELETE FROM contact_messages WHERE id = ?", id);
        return ResponseEntity.noContent().build();
    }

    public record Submission(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Pattern(regexp = "[+][1-9][0-9]{6,14}") String phone,
            @NotBlank @Size(max = 4000) String message
    ) {}

    public record Message(long id, String name, String phone, String message, Instant createdAt) {}
}
