import React from "react";
import { Box, Link } from "@mui/material";
import { safeUrl } from "../content.js";

export default function FeaturedProject({ project }) {
  const imageUrl = safeUrl(project.imageUrl);
  const projectUrl = safeUrl(project.url);

  return (
    <figure id="featured-project" className="project" aria-labelledby="project-name">
      <Box className="project-media">
        {imageUrl && (
          <img
            src={imageUrl}
            alt={project.imageAlt}
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
          />
        )}
      </Box>
      <figcaption>
        <p>
          <Link
            id="project-name"
            component={projectUrl ? "a" : "span"}
            href={projectUrl}
            underline="none"
          >
            {project.name}
          </Link>
        </p>
      </figcaption>
    </figure>
  );
}
