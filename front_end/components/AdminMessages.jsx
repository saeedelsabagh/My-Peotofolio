import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Link, Typography } from "@mui/material";
import { adminApi, adminError } from "../adminApi.js";

export default function AdminMessages({ onUnauthorized }) {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState("");
  const [revision, refresh] = useState(0);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    let active = true;
    adminApi.contactMessages().then(items => {
      if (active) setMessages(items);
    }).catch(problem => {
      if (active && !onUnauthorized(problem)) setError(adminError(problem, "Could not load messages."));
    });
    async function remove(item) {
    if (!window.confirm("Delete this message from " + item.name + "?")) return;
    setDeleting(item.id);
    setError("");
    try {
      await adminApi.deleteContactMessage(item.id);
      setMessages(items => items.filter(message => message.id !== item.id));
    } catch (problem) {
      if (!onUnauthorized(problem)) setError(adminError(problem, "Could not delete the message."));
    } finally {
      setDeleting(null);
    }
  }

  return () => { active = false; };
  }, [revision]);

  async function remove(item) {
    if (!window.confirm("Delete this message from " + item.name + "?")) return;
    setDeleting(item.id);
    setError("");
    try {
      await adminApi.deleteContactMessage(item.id);
      setMessages(items => items.filter(message => message.id !== item.id));
    } catch (problem) {
      if (!onUnauthorized(problem)) setError(adminError(problem, "Could not delete the message."));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <Box sx={{ maxWidth: "48rem", display: "grid", gap: 2 }}>
      <Button variant="outlined" disabled={deleting !== null} sx={{ justifySelf: "start" }} onClick={() => {
        setError("");
        setMessages(null);
        refresh(value => value + 1);
      }}>Refresh</Button>
      {error && <Alert severity="error">{error}</Alert>}
      {!error && !messages && <Typography role="status">Loading messages…</Typography>}
      {messages?.length === 0 && <Typography>No messages yet.</Typography>}
      {messages?.map(item => (
        <Box component="article" key={item.id} sx={{ py: 2, borderTop: "1px solid", borderColor: "divider", overflowWrap: "anywhere" }}>
          <Typography component="h2" fontWeight={700}>{item.name}</Typography>
          <Typography variant="caption" component="time" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</Typography>
          <Typography sx={{ my: 1, whiteSpace: "pre-wrap" }}>{item.message}</Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5 }}>
            <Link href={"https://wa.me/" + item.phone.slice(1)} target="_blank" rel="noopener noreferrer">{item.phone} · Reply on WhatsApp</Link>
            <Button size="small" color="error" disabled={deleting !== null} onClick={() => remove(item)} aria-label={"Delete message from " + item.name}>
              {deleting === item.id ? "Deleting…" : "Delete"}
            </Button>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
