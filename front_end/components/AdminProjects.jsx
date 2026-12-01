import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import { adminApi, adminError } from "../adminApi.js";
import { safeUrl } from "../content.js";
import AdminFields, { projectFields, readFields } from "./AdminFields.jsx";
import AdminImagePicker, { imageFormData } from "./AdminImagePicker.jsx";

export default function AdminProjects({ onUnauthorized }) {
  const [projects, setProjects] = useState(null);
  const [editor, setEditor] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let active = true;
    adminApi.projects().then(items => { if (active) setProjects(items); })
      .catch(error => { if (active) setMessage({ severity: "error", text: adminError(error, "Could not load projects.") }); });
    return () => { active = false; };
  }, []);

  async function perform(action, success) {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      if (success) setMessage({ severity: "success", text: success });
    } catch (error) {
      if (!onUnauthorized(error)) setMessage({ severity: "error", text: adminError(error, "Could not complete this action.") });
    } finally {
      setBusy(false);
    }
  }

  function select(project) {
    void perform(async () => setEditor(await adminApi.project(project.slug)));
  }

  function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = readFields(form, projectFields);
    const file = new FormData(form).get("coverFile");
    const editingId = editor.id;
    void perform(async () => {
      const saved = editingId
        ? await adminApi.updateProject(editingId, values)
        : await adminApi.saveProject(values);
      setProjects(items => editingId ? items.map(item => item.id === editingId ? saved : item) : [...items, saved]);
      setEditor(saved);

      if (file?.size) {
        try {
          const image = await adminApi.uploadImage(saved.id, imageFormData(file));
          setEditor(current => ({ ...current, images: [...(current.images ?? []), image] }));
          const updated = await adminApi.updateProject(saved.id, { ...values, coverImageUrl: image.imageUrl });
          setProjects(items => items.map(item => item.id === saved.id ? updated : item));
          setEditor(updated);
        } catch (error) {
          if (error.status === 401 || error.status === 403) throw error;
          throw new Error("Project saved, but the cover could not be set. " + adminError(error, "Try again."));
        }
      }
    }, file?.size ? "Project and cover saved." : editingId ? "Project updated." : "Project created.");
  }

  function upload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.namedItem("file");
    const files = Array.from(input.files);
    const projectId = editor.id;
    if (!files.length) return;

    void perform(async () => {
      const failed = new DataTransfer();
      for (const file of files) {
        try {
          const image = await adminApi.uploadImage(projectId, imageFormData(file));
          setEditor(current => ({ ...current, images: [...(current.images ?? []), image] }));
        } catch (error) {
          if (error.status === 401 || error.status === 403) throw error;
          failed.items.add(file);
        }
      }

      input.files = failed.files;
      const uploaded = files.length - failed.files.length;
      if (failed.files.length) {
        const names = Array.from(failed.files, file => file.name).join(", ");
        setMessage({ severity: "error", text: `${uploaded} of ${files.length} uploaded. Try again for: ${names}.` });
      } else {
        setMessage({ severity: "success", text: uploaded === 1 ? "Image uploaded." : `${uploaded} images uploaded.` });
      }
    });
  }

  function remove() {
    const { type, id } = pendingDelete;
    setPendingDelete(null);
    void perform(async () => {
      if (type === "image") {
        const removing = editor.images.find(image => image.id === id);
        if (removing?.imageUrl === editor.coverImageUrl) {
          const values = Object.fromEntries(projectFields.map(([key]) => [key, editor[key] ?? null]));
          const updated = await adminApi.updateProject(editor.id, { ...values, coverImageUrl: null });
          setProjects(items => items.map(item => item.id === editor.id ? updated : item));
          setEditor(updated);
        }
        await adminApi.deleteImage(id);
        setEditor(current => ({ ...current, images: current.images.filter(image => image.id !== id) }));
      } else {
        await adminApi.deleteProject(id);
        setProjects(items => items.filter(item => item.id !== id));
        if (editor?.id === id) setEditor(null);
      }
    }, type === "image" ? "Image deleted." : "Project deleted.");
  }

  return (
    <Box component="section" aria-label="Manage projects">
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
        <Typography component="h2" sx={{ fontWeight: 700 }}>Projects</Typography>
        <Button variant="contained" disabled={busy || !projects} onClick={() => { setEditor({}); setMessage(null); }} sx={{ textTransform: "none" }}>New project</Button>
      </Box>
      {message && <Alert severity={message.severity} sx={{ mb: 2 }}>{message.text}</Alert>}
      {!projects ? (!message && <Typography role="status">Loading projects…</Typography>) : (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(14rem, .75fr) minmax(0, 2fr)" }, gap: 3 }}>
          <Box>
            {!projects.length && <Typography color="text.secondary">No projects yet.</Typography>}
            {projects.map(project => (
              <Box key={project.id} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, borderTop: "1px solid #d5d5d3", py: 1 }}>
                <Typography sx={{ overflowWrap: "anywhere" }}>{project.title}</Typography>
                <Button onClick={() => select(project)} disabled={busy} sx={{ textTransform: "none" }}>Edit</Button>
              </Box>
            ))}
          </Box>
          {editor && (
            <Box>
              <Typography component="h3" sx={{ mb: 2, fontWeight: 700 }}>{editor.id ? "Edit project" : "New project"}</Typography>
              <Box component="form" key={editor.id ? editor.id + ":" + (editor.coverImageUrl ?? "") : "new"} onSubmit={save}>
                <AdminFields fields={projectFields} values={editor} afterField={name => name === "coverImageUrl" && (
                  <AdminImagePicker name="coverFile" label="Upload cover" imageUrl={editor.coverImageUrl} disabled={busy} />
                )} />
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}>
                  <Button type="submit" variant="contained" disabled={busy} sx={{ textTransform: "none" }}>Save project</Button>
                  {editor.id && <Button color="error" disabled={busy} onClick={() => setPendingDelete({ type: "project", id: editor.id })} sx={{ textTransform: "none" }}>Delete project</Button>}
                </Box>
              </Box>
              {editor.id && (
                <Box component="section" aria-label="Project images" sx={{ mt: 3, pt: 2, borderTop: "1px solid #d5d5d3" }}>
                  <Typography component="h3" sx={{ mb: 1, fontWeight: 700 }}>Images</Typography>
                  <Box component="form" onSubmit={upload} sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1, mb: 2 }}>
                    <input type="file" name="file" aria-label="Select project images" multiple disabled={busy} accept="image/jpeg,image/png,image/webp" required style={{ maxWidth: "100%" }} />
                    <Button type="submit" variant="contained" disabled={busy} sx={{ textTransform: "none" }}>{busy ? "Please wait…" : "Upload images"}</Button>
                  </Box>
                  {(editor.images ?? []).map((image, index) => (
                    <Box key={image.id} sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 0.75 }}>
                      {safeUrl(image.imageUrl) && <Box component="img" src={safeUrl(image.imageUrl)} alt="" sx={{ width: 64, height: 46, objectFit: "cover" }} />}
                      <Typography>{image.altText || "Image " + (index + 1)}</Typography>
                      <Button color="error" disabled={busy} onClick={() => setPendingDelete({ type: "image", id: image.id })} sx={{ textTransform: "none" }}>Remove image</Button>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          )}
        </Box>
      )}
      <Dialog open={Boolean(pendingDelete)} onClose={() => setPendingDelete(null)}>
        <DialogTitle>Delete this {pendingDelete?.type}?</DialogTitle>
        <DialogContent>This will permanently remove the {pendingDelete?.type}.</DialogContent>
        <DialogActions>
          <Button onClick={() => setPendingDelete(null)}>Cancel</Button>
          <Button color="error" onClick={remove}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
