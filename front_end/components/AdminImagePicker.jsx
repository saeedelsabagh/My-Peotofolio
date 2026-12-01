import React, { useEffect, useState } from "react";
import { Avatar, Box, Button, Typography } from "@mui/material";
import { safeUrl } from "../content.js";

export function imageFormData(file) {
  const body = new FormData();
  body.append("file", file);
  return body;
}

export default function AdminImagePicker({ name, label, disabled, imageUrl }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
      <Avatar variant="rounded" src={file ? preview : safeUrl(imageUrl)} alt="" sx={{ width: 44, height: 44 }}><span /></Avatar>
      <Button component="label" variant="outlined" disabled={disabled} sx={{ textTransform: "none" }}>
        {label}
        <input type="file" name={name} accept="image/jpeg,image/png,image/webp"
          onChange={event => setFile(event.target.files?.[0] || null)}
          style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clipPath: "inset(50%)" }}
        />
      </Button>
      <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>{file?.name || "Applied when you save."}</Typography>
    </Box>
  );
}
