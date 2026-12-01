import { localPortfolio } from "./content.js";

export const homepageProjectCount = 3;
export const portfolioRevisionKey = "portfolio-data-revision";

async function getJson(path, signal, allowMissing = false, cache = "no-store") {
  const timeout = AbortSignal.timeout(6000);
  const response = await fetch("/api/" + path, {
    headers: { Accept: "application/json" },
    cache,
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });

  if (allowMissing && response.status === 404) return null;
  if (!response.ok) throw new Error(`GET /api/${path} returned ${response.status}`);
  return response.json();
}

function getProjectJson(path, signal) {
  let revision;
  try {
    revision = localStorage.getItem(portfolioRevisionKey);
  } catch {
    // The response can still use its normal cache lifetime.
  }
  const separator = path.includes("?") ? "&" : "?";
  const versionedPath = revision ? path + separator + "v=" + encodeURIComponent(revision) : path;
  return getJson(versionedPath, signal, false, "default");
}

function projectPreview(project) {
  return {
    id: project.id,
    slug: project.slug,
    name: project.title,
    category: project.projectType ?? "",
    description: project.shortDescription ?? "",
    details: "",
    featured: project.featured,
    liveUrl: project.liveUrl,
    liveSiteReason: project.liveSiteReason,
    photoCount: project.photoCount,
    coverColor: "#e2e5e8",
    photos: [{ title: "Project preview", url: project.coverImageUrl }],
    source: "api",
  };
}

export async function loadProjectPhotos(projectId, page, signal) {
  const result = await getProjectJson(`projects/${projectId}/images?page=${page}`, signal);
  const photos = result.images.map((image, index) => ({
    id: image.id,
    title: image.altText || `Project screen ${page * 6 + index + 1}`,
    url: image.imageUrl,
  }));
  return { photos, hasMore: result.hasMore };
}

export async function loadPortfolio(signal) {
  const [profile, listing, content] = await Promise.all([
    getJson("profile", signal, true),
    getProjectJson("projects", signal),
    getJson("site-content", signal, true).catch(() => null),
  ]);
  const projects = [...listing]
    .sort((a, b) => Number(b.featured) - Number(a.featured)
      || (a.displayOrder ?? Infinity) - (b.displayOrder ?? Infinity)
      || a.id - b.id)
    .map(projectPreview);
  const featured = projects[0];

  return {
    ...localPortfolio,
    ...content,
    hero: { ...localPortfolio.hero, ...content?.hero },
    formLabels: { ...localPortfolio.formLabels, ...content?.formLabels },
    navLabels: { ...localPortfolio.navLabels, ...content?.navLabels },
    projectLabels: { ...localPortfolio.projectLabels, ...content?.projectLabels },
    reviewSection: { ...localPortfolio.reviewSection, ...content?.reviewSection },
    footer: { ...localPortfolio.footer, ...content?.footer },
    support: { ...localPortfolio.support, ...content?.support },
    name: profile?.fullName || localPortfolio.name,
    avatarUrl: profile?.profileImageUrl || localPortfolio.avatarUrl,
    location: profile?.location || localPortfolio.contact.location,
    resumeUrl: profile?.resumeUrl ?? "",
    contact: { ...localPortfolio.contact, ...content?.contact, location: profile?.location || localPortfolio.contact.location },
    headline: profile?.headline?.trim()
      ? profile.headline.trim().split(/\r?\n/).filter(line => line.trim()).map(text => ({ text }))
      : localPortfolio.headline,
    description: profile?.introduction || localPortfolio.description,
    emailUrl: profile?.email ? "mailto:" + profile.email : localPortfolio.emailUrl,
    availableForWork: profile?.availableForWork !== false,
    availability: profile?.availableForWork === false ? (content?.bookedLabel ?? localPortfolio.bookedLabel) : (content?.availability ?? localPortfolio.availability),
    about: { ...localPortfolio.about, ...content?.about, description: profile?.about || localPortfolio.about.description },
    projects,
    moreProjects: [],
    featuredProject: featured ? {
      name: featured.name,
      url: "#case-study/" + encodeURIComponent(featured.slug),
      description: featured.description,
      meta: featured.category,
      imageUrl: featured.photos[0].url,
      imageAlt: featured.name,
    } : null,
  };
}

export async function loadProject(slug, signal) {
  const item = await getProjectJson("projects/" + encodeURIComponent(slug) + "?includeImages=false", signal);
  const preview = projectPreview(item);
  return {
    ...preview,
    details: item.description ?? "",
    challenge: item.challenge,
    solution: item.solution,
    architecture: item.architecture,
    role: item.role,
    liveUrl: item.liveUrl,
    technologies: (item.skills ?? []).map(skill => skill.name),
    photos: preview.photos,
  };
}
