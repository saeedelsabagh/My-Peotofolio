import React, { useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Link, Typography } from "@mui/material";
import ProjectGallery from "./ProjectGallery.jsx";
import { loadProjectPhotos } from "../api.js";
import { projectDataNotice, safeUrl } from "../content.js";

function formatBold(text) {
  return text.split(/(\*\*[^*\n]+\*\*)/).map((part, index) =>
    index % 2 ? <strong key={index}>{part.slice(2, -2)}</strong> : part
  );
}

function ProjectText({ text }) {
  // Older descriptions can contain feature bullets in a single line.
  const lines = text.trim().replace(/[^\S\r\n]+(?=-\s+\*\*[^*\r\n]+\*\*)/g, "\n").split(/\r?\n/);
  const blocks = [];
  let previousType;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      previousType = undefined;
      continue;
    }
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const type = bullet ? "list" : "paragraph";
    if (previousType !== type) blocks.push({ type, lines: [] });
    blocks.at(-1).lines.push(bullet ? bullet[1] : line);
    previousType = type;
  }

  return (
    <Box sx={{ display: "grid", gap: 1.5, color: "var(--muted)", overflowWrap: "anywhere", "& strong": { color: "var(--text)" } }}>
      {blocks.map((block, index) => block.type === "list" ? (
        <Box key={index} component="ul" sx={{ my: 0, pl: 2.5, lineHeight: 1.65, "& li + li": { mt: 0.75 } }}>
          {block.lines.map((line, item) => <li key={item}>{formatBold(line)}</li>)}
        </Box>
      ) : (
        <Typography key={index} component="p" sx={{ lineHeight: 1.7, whiteSpace: "pre-line" }}>
          {formatBold(block.lines.join("\n"))}
        </Typography>
      ))}
    </Box>
  );
}

function PagedGallery({ project }) {
  const sentinel = useRef(null);
  const [photos, setPhotos] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [requestNumber, retry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    loadProjectPhotos(project.id, page, request.signal).then(result => {
      if (request.signal.aborted) return;
      setPhotos(current => [...current, ...result.photos]);
      setHasMore(result.hasMore);
    }).catch(() => {
      if (!request.signal.aborted) setError(true);
    }).finally(() => {
      if (!request.signal.aborted) setLoading(false);
    });
    return () => request.abort();
  }, [project.id, page, requestNumber]);

  useEffect(() => {
    if (loading || error || !hasMore || !sentinel.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setLoading(true);
      setPage(value => value + 1);
    }, { rootMargin: "0px 0px 320px 0px" });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [loading, error, hasMore]);

  function retryPage() {
    setError(false);
    setLoading(true);
    retry(value => value + 1);
  }

  return (
    <>
      {photos.length > 0 && <ProjectGallery project={{ ...project, photos }} />}
      {!photos.length && !loading && !error && <ProjectGallery project={project} />}
      {error && <Alert severity="error" sx={{ mt: 2 }}>Could not load photos. Try again.</Alert>}
      {hasMore && !error && <Box ref={sentinel} aria-hidden="true" sx={{ height: 1 }} />}
      {loading && <Typography role="status" sx={{ mt: 2 }}>Loading photos…</Typography>}
      {error && <Button onClick={retryPage} variant="outlined" sx={{ mt: 2 }}>Try again</Button>}
    </>
  );
}

export default function CaseStudyPage({ copy, project, backTo, loading, error, galleryRevision }) {
  const sections = project ? [
    ["challenge", copy.challenge, project.challenge],
    ["solution", copy.solution, project.solution],
    ["architecture", copy.architecture, project.architecture],
    ["role", copy.role, project.role],
  ] : [];
  const liveUrl = safeUrl(project?.liveUrl);

  return (
    <Box component="main" className="container" sx={{ py: { xs: 3, md: 5 } }}>
      <Link href={backTo} color="inherit" sx={{ fontSize: ".875rem" }}>{copy.back}</Link>
      <Box component="header" sx={{ maxWidth: "74ch", mt: 3, mb: 3 }}>
        {project?.category && <Typography sx={{ mb: 1, color: "var(--muted)", fontSize: ".875rem" }}>{project.category}</Typography>}
        <Typography component="h1" sx={{ fontSize: { xs: "2rem", md: "3.25rem" }, fontWeight: 750, lineHeight: 1.1, overflowWrap: "anywhere" }}>
          {project?.name ?? (loading ? "Loading project…" : error ? "Project unavailable" : "Project not found")}
        </Typography>
        {project?.description && <Typography sx={{ mt: 2, fontSize: "1.1rem", lineHeight: 1.55, overflowWrap: "anywhere" }}>{project.description}</Typography>}
      </Box>
      {!project && error && <Alert severity="warning">Project details are temporarily unavailable.</Alert>}
      {project && (
        <>
          <Box sx={{ maxWidth: "74ch" }}>
            <Alert severity="info" variant="outlined" sx={{ mb: 2.5 }}>{projectDataNotice}</Alert>
            {project.details?.trim() && <ProjectText text={project.details} />}
            {sections.map(([key, label, value]) => value?.trim() && (
              <Box component="section" key={key} aria-labelledby={"case-" + key} sx={{ mt: 3.5, pt: 2.5, borderTop: "1px solid #d5d5d3" }}>
                <Typography id={"case-" + key} component="h2" sx={{ mb: 1, fontSize: "1.25rem", fontWeight: 750 }}>{label}</Typography>
                <ProjectText text={value} />
              </Box>
            ))}
            {project.technologies?.length > 0 && (
              <Typography sx={{ color: "var(--muted)", mt: 3 }}>{project.technologies.join(" · ")}</Typography>
            )}
            {liveUrl && <Link href={liveUrl} sx={{ display: "inline-block", mt: 2 }}>{copy.live}</Link>}
            {loading && <Typography role="status" sx={{ mt: 2 }}>Loading project details…</Typography>}
            {error && <Typography role="status" sx={{ mt: 2 }}>Project details are temporarily unavailable.</Typography>}
          </Box>
          <Box sx={{ mt: 4 }}>
            {project.source === "api"
              ? <PagedGallery key={project.id + ":" + galleryRevision} project={project} />
              : <ProjectGallery project={project} />}
          </Box>
        </>
      )}
    </Box>
  );
}