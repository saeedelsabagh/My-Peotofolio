import React, { useState } from "react";
import { Alert, Button, Stack, TextField } from "@mui/material";
import { adminApi, adminError } from "../adminApi.js";

export default function ContactForm({ copy, id = "support-contact-form", draftLayout = false }) {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { name, phone, message } = Object.fromEntries(new FormData(form));

    const number = phone.trim().replace(/[\s()-]/g, "");
    if (!/^\+[1-9]\d{6,14}$/.test(number)) {
      setFeedback({ severity: "error", text: "Enter a WhatsApp number with its country code." });
      return;
    }

    setSending(true);
    setFeedback(null);
    try {
      await adminApi.sendContactMessage({ name: name.trim(), phone: number, message: message.trim() });
      form.reset();
      setFeedback({ severity: "success", text: "Message sent." });
    } catch (problem) {
      setFeedback({ severity: "error", text: adminError(problem, "Your message could not be sent. Please try again.") });
    } finally {
      setSending(false);
    }
  }

  return (
    <Stack id={id} component="form" onSubmit={submit} spacing={2} sx={{ mt: 3, maxWidth: draftLayout ? "32rem" : "28rem", ...(draftLayout && { display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2, "& > *": { m: "0 !important" }, "& > :nth-child(n+3)": { gridColumn: "1 / -1" } }) }}>
      <TextField name="name" label={copy.name} autoComplete="name" required size="small" />
      <TextField name="phone" label={copy.phone} autoComplete="tel" type="tel" helperText="Include your country code, e.g. +20" required size="small" />
      <TextField name="message" label={copy.message} required multiline minRows={3} />
      <Button type="submit" variant="outlined" disabled={sending} sx={{ alignSelf: "flex-start", justifySelf: "start", textTransform: "none", ...(draftLayout && { bgcolor: "#191711", color: "#fff", borderColor: "#191711", "&:hover": { bgcolor: "#292720" } }) }}>
        {sending ? "Sending..." : copy.send}
      </Button>
      {feedback && <Alert severity={feedback.severity}>{feedback.text}</Alert>}
    </Stack>
  );
}
