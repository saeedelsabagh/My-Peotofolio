import React, { useState } from "react";
import { Alert, Box, Button, Link, TextField, Typography } from "@mui/material";
import { adminApi, adminError } from "../adminApi.js";
import AdminMessages from "./AdminMessages.jsx";

export const sessionKey = "portfolio-admin-session";

export default function AdminPage() {
  const [signedIn, setSignedIn] = useState(() => sessionStorage.getItem(sessionKey) === "active");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function endSession() {
    sessionStorage.removeItem(sessionKey);
    setSignedIn(false);
  }

  function onUnauthorized(problem) {
    if (problem?.status !== 401 && problem?.status !== 403) return false;
    endSession();
    setError("Your session is no longer active. Sign in again.");
    return true;
  }

  async function login(event) {
    event.preventDefault();
    const credentials = Object.fromEntries(new FormData(event.currentTarget));
    credentials.email = credentials.email.trim();
    setBusy(true);
    setError("");
    try {
      await adminApi.login(credentials);
      sessionStorage.setItem(sessionKey, "active");
      setSignedIn(true);
      window.location.hash = "";
    } catch (problem) {
      setError(adminError(problem, "Could not sign in."));
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError("");
    try {
      await adminApi.logout();
      endSession();
    } catch (problem) {
      if (!onUnauthorized(problem)) setError(adminError(problem, "Could not sign out."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box component="main" className="container" sx={{ py: { xs: 3, md: 5 }, maxWidth: "84rem", mx: "auto" }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, pb: 2, mb: 3, borderBottom: "1px solid #d5d5d3" }}>
        <Link href="#" color="inherit" underline="hover">Back to portfolio</Link>
        {signedIn && <Button variant="outlined" onClick={logout} disabled={busy} sx={{ textTransform: "none" }}>Sign out</Button>}
      </Box>
      <Typography component="h1" sx={{ mb: 2, fontWeight: 750 }}>{signedIn ? "Contact messages" : "Admin sign in"}</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {signedIn ? (
        <AdminMessages onUnauthorized={onUnauthorized} />
      ) : (
        <Box component="form" onSubmit={login} sx={{ maxWidth: "24rem", display: "grid", gap: 2 }}>
          <TextField name="email" label="Email" type="email" autoComplete="username" required />
          <TextField name="password" label="Password" type="password" autoComplete="current-password" required />
          <Button type="submit" variant="contained" disabled={busy} sx={{ justifySelf: "start", textTransform: "none" }}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </Box>
      )}
    </Box>
  );
}
