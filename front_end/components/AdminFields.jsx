import React from "react";
import { Box, Checkbox, FormControlLabel, TextField } from "@mui/material";

export const profileFields = [
  ["fullName", "Full name", { maxLength: 255 }],
  ["headline", "Headline", { maxLength: 255 }],
  ["email", "Email", { type: "email", maxLength: 254 }],
  ["location", "Location", { maxLength: 255 }],
  ["profileImageUrl", "Profile image URL", { maxLength: 255 }],
  ["resumeUrl", "Resume URL", { type: "url", maxLength: 255 }],
  ["introduction", "Hero description", { rows: 3, maxLength: 16383 }],
  ["about", "About", { rows: 5, maxLength: 100000 }],
  ["availableForWork", "Available for work", { type: "checkbox", initial: true }],
];

export const projectFields = [
  ["title", "Project title", { required: true, maxLength: 255 }],
  ["slug", "Slug", { required: true, maxLength: 255, pattern: "[a-z0-9]+(?:-[a-z0-9]+)*" }],
  ["projectType", "Project type", { maxLength: 255 }],
  ["role", "My role", { maxLength: 255 }],
  ["coverImageUrl", "Cover image URL", { maxLength: 255 }],
  ["liveUrl", "Live site URL", { type: "url", maxLength: 255 }],
  ["liveSiteReason", "Reason the live site is unavailable", { maxLength: 255 }],
  ["displayOrder", "Display order", { type: "number", min: 0, max: 2147483647, step: 1 }],
  ["featured", "Feature on homepage", { type: "checkbox" }],
  ["shortDescription", "Short description", { required: true, rows: 2, maxLength: 500 }],
  ["description", "Full description", { required: true, rows: 4, maxLength: 100000 }],
  ["challenge", "Challenge", { rows: 3, maxLength: 16383 }],
  ["solution", "Solution", { rows: 3, maxLength: 100000 }],
  ["architecture", "Architecture", { rows: 3, maxLength: 100000 }],
];

export function readFields(form, fields) {
  const formData = new FormData(form);
  return Object.fromEntries(fields.map(([name, , { type }]) => {
    const value = formData.get(name)?.trim();
    return [name, type === "checkbox" ? formData.has(name)
      : type === "number" ? (value ? Number(value) : null)
      : value || null];
  }));
}

export default function AdminFields({ values, fields, afterField }) {
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
      {fields.map(([name, label, { type, rows, required, initial, ...inputAttributes }]) => {
        if (type === "checkbox") {
          return <FormControlLabel key={name} label={label} control={<Checkbox name={name} defaultChecked={values?.[name] ?? initial ?? false} />} />;
        }
        return (
          <React.Fragment key={name}>
            <TextField name={name} label={label} type={type} defaultValue={values?.[name] ?? ""}
              required={required} multiline={Boolean(rows)} minRows={rows} fullWidth size="small"
              slotProps={{ htmlInput: inputAttributes }}
              sx={{ gridColumn: rows ? "1 / -1" : undefined }}
            />
            {afterField?.(name)}
          </React.Fragment>
        );
      })}
    </Box>
  );
}
