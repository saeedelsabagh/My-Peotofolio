import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Typography } from "@mui/material";
import AdminFields, { profileFields, readFields } from "./AdminFields.jsx";
import AdminImagePicker, { imageFormData } from "./AdminImagePicker.jsx";
import { adminApi, adminError } from "../adminApi.js";

export default function AdminProfile({ onUnauthorized, onSaved }) {
  const [profile, setProfile] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let active = true;
    adminApi.profile().then(value => { if (active) setProfile(value); })
      .catch(error => { if (active) setMessage({ severity: "error", text: adminError(error, "Could not load the profile.") }); });
    return () => { active = false; };
  }, []);

  async function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = readFields(form, profileFields);
    const file = new FormData(form).get("profilePhoto");
    setBusy(true);
    setMessage(null);
    try {
      const saved = await adminApi.saveProfile(values);
      setProfile(saved);
      if (file?.size) {
        try {
          setProfile(await adminApi.uploadProfileImage(imageFormData(file)));
        } catch (error) {
          if (error.status === 401 || error.status === 403) throw error;
          throw new Error("Profile saved, but the image could not be uploaded. " + adminError(error, "Try again."));
        }
      }
      onSaved?.();
      setMessage({ severity: "success", text: file?.size ? "Profile and image saved." : "Profile saved." });
    } catch (error) {
      if (!onUnauthorized(error)) setMessage({ severity: "error", text: adminError(error, "Could not save the profile.") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box component="section" aria-label="Profile settings">
      <Typography component="h2" sx={{ mb: 2, fontWeight: 700 }}>Profile</Typography>
      {message && <Alert severity={message.severity} sx={{ mb: 2 }}>{message.text}</Alert>}
      {profile === undefined ? (!message && <Typography role="status">Loading profile…</Typography>) : (
        <Box component="form" key={profile?.profileImageUrl ?? "profile"} onSubmit={save} sx={{ maxWidth: "52rem" }}>
          <AdminFields fields={profileFields} values={profile} afterField={name => name === "profileImageUrl" && (
            <AdminImagePicker name="profilePhoto" label="Upload profile photo" imageUrl={profile?.profileImageUrl} disabled={busy} />
          )} />
          <Button type="submit" variant="contained" disabled={busy} sx={{ mt: 2, textTransform: "none" }}>Save profile</Button>
        </Box>
      )}
    </Box>
  );
}
