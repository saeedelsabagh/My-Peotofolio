import { portfolioRevisionKey } from "./api.js";

async function request(path, options = {}, allowMissing = false) {
  const response = await fetch("/api/" + path, {
    credentials: "same-origin",
    cache: "no-store",
    ...options,
  });
  if (allowMissing && response.status === 404) return null;
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    const error = new Error(problem?.detail || `Request failed (${response.status}).`);
    error.status = response.status;
    error.fields = problem?.errors;
    throw error;
  }
  return response.status === 204 ? null : response.json().catch(() => null);
}

async function change(path, method, body) {
  const csrf = await request("auth/csrf", { cache: "no-store" });
  const headers = { [csrf.headerName]: csrf.token };
  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  const result = await request(path, { method, headers, body });
  if (path.startsWith("admin/") && !path.startsWith("admin/contact-messages/")) {
    try {
      localStorage.setItem(portfolioRevisionKey, String(Date.now()) + ":" + Math.random());
    } catch {
      // The public page still refreshes when returning from the dashboard.
    }
  }
  return result;
}

export const adminApi = {
  contactMessages: () => request("admin/contact-messages"),
  deleteContactMessage: id => change("admin/contact-messages/" + id, "DELETE"),
  sendContactMessage: body => change("contact-messages", "POST", body),
  login: credentials => change("auth/login", "POST", credentials),
  logout: () => change("auth/logout", "POST"),
  siteContent: () => request("site-content"),
  saveSiteContent: body => change("admin/site-content", "PUT", body),
  uploadSiteImage: body => change("admin/site-content/image", "POST", body),
  profile: () => request("profile", {}, true),
  saveProfile: body => change("admin/profile", "PUT", body),
  uploadProfileImage: body => change("admin/profile/image", "POST", body),
  projects: () => request("projects"),
  project: slug => request("projects/" + encodeURIComponent(slug)),
  saveProject: body => change("admin/projects", "POST", body),
  updateProject: (id, body) => change("admin/projects/" + id, "PUT", body),
  deleteProject: id => change("admin/projects/" + id, "DELETE"),
  uploadImage: (projectId, body) => change("admin/projects/" + projectId + "/images", "POST", body),
  deleteImage: id => change("admin/project-images/" + id, "DELETE"),
};

export function adminError(error, fallback) {
  const fields = error?.fields?.map(({ field, message }) => field + ": " + message);
  return fields?.length ? fields.join(" · ") : error?.message || fallback;
}
