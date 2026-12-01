import React, { useEffect, useState } from "react";
import { Alert, Box, Button, MenuItem, TextField, Typography } from "@mui/material";
import { adminApi, adminError } from "../adminApi.js";
import { localPortfolio } from "../content.js";
import AdminImagePicker, { imageFormData } from "./AdminImagePicker.jsx";

const groups = {
  "Home": ["availability", "bookedLabel", "currentWork", "bookingUrl", "messageUrl", "hero", "navLabels", "proofUrl"],
  "Principles": ["principles"],
  "Projects and support": ["work", "support", "projectLabels"],
  "Process": ["process"],
  "About": ["about"],
  "About page": ["aboutPage"],
  "About timeline": ["aboutTimeline"],
  "Contact": ["contact", "formLabels"],
  "Footer": ["footer"],
  "Reviews": ["reviewSection", "testimonials"],
};

const defaultReviews = reviewIds(localPortfolio.testimonials);

const labels = {
  arabic: "Arabic text", english: "English text", project: "Project or service",
  originalUrl: "Original screenshot URL", messageUrl: "WhatsApp link",
};

function fieldLabel(key) {
  const words = key.replace(/([A-Z])/g, " $1");
  return labels[key] || words[0].toUpperCase() + words.slice(1);
}

function ContentFields({ value, path, disabled, update }) {
  const key = path.at(-1);
  const timelineSteps = path[0] === "aboutTimeline" && key === "steps";
  const itemName = timelineSteps ? "step" : "review";
  const canAdd = timelineSteps || key === "testimonials";
  const newItem = timelineSteps
    ? { period: "", title: "", description: "", highlights: "" }
    : { name: "", project: "", arabic: "", english: "", originalUrl: "" };
  if (Array.isArray(value)) return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Typography fontWeight={700}>{fieldLabel(key)}</Typography>
      {value.map((item, index) => (
        <Box key={item.id ?? index} sx={{ display: "grid", gap: 1.5, p: 2, border: "1px solid", borderColor: "divider" }}>
          <Typography fontWeight={600}>{canAdd ? fieldLabel(itemName) : fieldLabel(key)} {index + 1}</Typography>
          <ContentFields value={item} path={[...path, index]} disabled={disabled} update={update} />
          {canAdd && <Button color="error" disabled={disabled} onClick={() => update(path, value.filter((_, i) => i !== index))}>Remove {itemName}</Button>}
        </Box>
      ))}
      {canAdd && <Button disabled={disabled} onClick={() => update(path, [...value, { id: crypto.randomUUID(), ...newItem }])}>Add {itemName}</Button>}
    </Box>
  );
  if (value && typeof value === "object") return (
    <Box sx={{ display: "grid", gap: 1.5 }}>
      {Object.entries(value).filter(([name]) => name !== "id" && !(key === "aboutPage" && ["caption", "locationNote"].includes(name)) && !(key === "formLabels" && ["email", "draft", "emailApp"].includes(name)) && !(key === "contact" && name === "location") && !(key === "about" && name === "description")).map(([name, item]) => (
        <ContentFields key={name} value={item} path={[...path, name]} disabled={disabled} update={update} />
      ))}
    </Box>
  );

  return (
    <Box sx={{ display: "grid", gap: 1 }}>
      <TextField label={fieldLabel(key)} value={value ?? ""} disabled={disabled} size="small" helperText={key === "highlights" ? "One point per line" : undefined}
        minRows={key === "description" && path[0] === "aboutPage" ? 6 : undefined}
        multiline={["title", "description", "arabic", "english", "note", "pricingNote", "buildText", "highlights"].includes(key)}
        onChange={event => update(path, event.target.value)} />
      {(key === "originalUrl" || key === "imageUrl") && (
        <AdminImagePicker name={path.join(".")} imageUrl={value} disabled={disabled} label={key === "originalUrl" ? "Upload original screenshot" : "Upload image"} />
      )}
    </Box>
  );
}

function reviewIds(items) {
  return items.map(item => ({ ...item, id: item.id ?? crypto.randomUUID() }));
}

function setField(content, path, value) {
  const parent = path.slice(0, -1).reduce((item, key) => item[key], content);
  parent[path.at(-1)] = value;
}

export default function AdminSiteContent({ reviews, section, onUnauthorized, onSaved }) {
  const [group, setGroup] = useState(reviews ? "Reviews" : section || "Home");
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(null);

  function report(problem) {
    if (!onUnauthorized(problem)) setError(adminError(problem, "Could not update site content."));
  }

  useEffect(() => {
    let active = true;
    adminApi.siteContent().then(value => {
      if (active) {
        const content = value?.testimonials ? { ...value, testimonials: reviewIds(value.testimonials) } : value || {};
        setData(content);
        setSaved(content);
      }
    }).catch(problem => { if (active) report(problem); });
    return () => { active = false; };
  }, []);

  const defaults = Object.fromEntries(groups[group].map(key => [key, localPortfolio[key]]));
  const fields = Object.fromEntries(groups[group].map(key => [key, defaults[key] && !Array.isArray(defaults[key]) && typeof defaults[key] === "object"
    ? { ...defaults[key], ...data?.[key] }
    : data?.[key] ?? (key === "testimonials" ? defaultReviews : defaults[key])]));

  function update(path, value) {
    setDirty(true);
    setData(previous => {
      const next = structuredClone({ ...previous, ...fields });
      setField(next, path, value);
      return next;
    });
  }

  async function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = structuredClone(fields);
    if (next.aboutTimeline?.steps.some(step => !step.title.trim())) {
      setError("Each step needs a title.");
      return;
    }
    if (reviews && next.testimonials.some(review => !review.name.trim() || !(review.arabic.trim() || review.english.trim()))) {
      setError("Each review needs a client name and review text.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");
    try {
      for (const [name, file] of form) {
        if (!(file instanceof File) || !file.size) continue;
        const { url } = await adminApi.uploadSiteImage(imageFormData(file));
        setField(next, name.split("."), url);
      }
      const content = await adminApi.saveSiteContent(next);
      setData(content);
      setSaved(content);
      setVersion(value => value + 1);
      setDirty(false);
      setMessage("Saved. Your changes are live.");
      onSaved?.();
    } catch (problem) {
      report(problem);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box sx={{ maxWidth: "42rem", display: "grid", gap: 2 }}>
      {!reviews && !section && <TextField select label="Section" value={group} disabled={busy || dirty} onChange={event => {
        setGroup(event.target.value);
        setMessage("");
        setError("");
      }}>
        {Object.keys(groups).filter(name => name !== "Reviews").map(name => <MenuItem key={name} value={name}>{name}</MenuItem>)}
      </TextField>}
      {!reviews && group === "Home" && <Typography variant="body2">Edit the headline and hero description in the Profile tab.</Typography>}
      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="success">{message}</Alert>}
      {data && <Box key={group + version} component="form" onSubmit={save} onChange={() => setDirty(true)} sx={{ display: "grid", gap: 2 }}>
        {Object.entries(fields).map(([key, value]) => <ContentFields key={key} path={[key]} value={value} disabled={busy} update={update} />)}
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button type="submit" variant="contained" disabled={busy}>{busy ? "Saving…" : "Update"}</Button>
          {dirty && <Button disabled={busy} onClick={() => {
            setData(saved);
            setVersion(value => value + 1);
            setDirty(false);
            setError("");
          }}>Discard edits</Button>}
        </Box>
      </Box>}
    </Box>
  );
}
