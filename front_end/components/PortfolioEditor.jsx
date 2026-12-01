import React from "react";
import { Box, Button, Dialog, DialogContent, DialogTitle, Stack } from "@mui/material";
import AdminSiteContent from "./AdminSiteContent.jsx";
import AdminProfile from "./AdminProfile.jsx";
import AdminProjects from "./AdminProjects.jsx";
import { adminApi } from "../adminApi.js";

export default function PortfolioEditor({ section, close, refresh }) {
  function onUnauthorized(error) {
    if (error?.status !== 401 && error?.status !== 403) return false;
    sessionStorage.removeItem("portfolio-admin-session");
    close();
    window.location.hash = "admin";
    return true;
  }

  async function signOut() {
    try {
      await adminApi.logout();
      sessionStorage.removeItem("portfolio-admin-session");
      close();
      refresh();
    } catch (error) {
      if (!onUnauthorized(error)) window.location.hash = "admin";
    }
  }

  function closeEditor() {
    close();
    if (section === "Projects") refresh();
  }

  const props = { onUnauthorized, onSaved: refresh };
  return (
    <>
      <Stack className="container" direction="row" spacing={1} justifyContent="flex-end">
        <Button href="#admin" size="small">Dashboard</Button>
        <Button onClick={signOut} size="small">Sign out</Button>
      </Stack>
      <Dialog open={Boolean(section)} onClose={closeEditor} fullWidth maxWidth="md" aria-labelledby="portfolio-editor-title">
        <DialogTitle id="portfolio-editor-title">
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box component="span">Update {section}</Box>
            <Button onClick={closeEditor}>Close</Button>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          {section === "Profile" && <AdminProfile {...props} />}
          {section === "Projects" && <AdminProjects {...props} />}
          {section && section !== "Profile" && section !== "Projects" && (
            <AdminSiteContent key={section} section={section} reviews={section === "Reviews"} {...props} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
