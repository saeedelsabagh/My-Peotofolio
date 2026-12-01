import React, { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import ScrollReveal from "./ScrollReveal.jsx";
import { localPortfolio } from "../content.js";
import { homepageProjectCount, loadPortfolio, loadProject, portfolioRevisionKey } from "../api.js";
import Navbar from "./Navbar.jsx";
import Hero from "./Hero.jsx";
import PortfolioPrinciples from "./PortfolioPrinciples.jsx";
import Projects from "./Projects.jsx";
import MoreProjects from "./MoreProjects.jsx";
import Testimonials from "./Testimonials.jsx";
import WorkProcess from "./WorkProcess.jsx";
import About from "./About.jsx";
import AboutPage from "./AboutPage.jsx";
import AboutTimeline from "./AboutTimeline.jsx";
import ProjectSupport from "./ProjectSupport.jsx";
import CaseStudyPage from "./CaseStudyPage.jsx";
import WorkPage from "./WorkPage.jsx";
import ContactPage from "./ContactPage.jsx";
import SiteFooter from "./SiteFooter.jsx";
import PortfolioEditor from "./PortfolioEditor.jsx";

const AdminPage = lazy(() => import("./AdminPage.jsx"));

const initialPortfolio = { ...localPortfolio, projects: [], moreProjects: [], featuredProject: null };

export default function HomePage() {
  const [portfolio, setPortfolio] = useState(initialPortfolio);
  const [loading, setLoading] = useState(true);
  const [portfolioError, setPortfolioError] = useState(false);
  const [revision, bumpRevision] = useState(0);
  const [detail, setDetail] = useState(null);
  const [editor, setEditor] = useState("");
  const canEdit = sessionStorage.getItem("portfolio-admin-session") === "active";
  const refresh = () => bumpRevision(value => value + 1);
  const tools = canEdit && <PortfolioEditor section={editor} close={() => setEditor("")} refresh={refresh} />;
  const update = (section, label = "Update") => canEdit && (
    <button className="portfolio-edit-button" type="button" aria-label={"Update " + section} onClick={() => setEditor(section)}>{label}</button>
  );
  const [hash, setHash] = useState(window.location.hash);
  const isAdmin = hash === "#admin";
  const isWork = hash === "#work";
  const isAbout = hash === "#about";
  const isContact = hash === "#contact";
  const fromWork = hash.startsWith("#work/");
  const isCaseStudy = fromWork || hash.startsWith("#case-study/");
  const projects = [...portfolio.projects, ...portfolio.moreProjects];
  const featuredProjects = projects.slice(0, homepageProjectCount);
  const slug = hash.split("/")[1];
  const project = isCaseStudy
    ? projects.find(item => encodeURIComponent(item.slug) === slug)
    : undefined;


  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const onStorage = event => {
      if (event.key === portfolioRevisionKey) bumpRevision(value => value + 1);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useLayoutEffect(() => {
    if (isAdmin || isWork || isAbout || isContact || isCaseStudy || !hash) window.scrollTo(0, 0);
    else document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, isAdmin, isWork, isAbout, isContact, isCaseStudy]);


  useEffect(() => {
    const request = new AbortController();
    if (isAdmin) return;
    setLoading(true);
    setPortfolioError(false);
    loadPortfolio(request.signal)
      .then(setPortfolio)
      .catch(error => {
        if (request.signal.aborted) return;
        console.warn("Could not load portfolio data.", error);
        setPortfolioError(true);
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });
    return () => request.abort();
  }, [isAdmin, revision]);

  const remoteSlug = project?.source === "api" ? project.slug : undefined;

  useEffect(() => {
    if (!remoteSlug) return;
    const request = new AbortController();
    loadProject(remoteSlug, request.signal)
      .then(value => {
        if (!request.signal.aborted) setDetail({ slug: remoteSlug, project: value });
      })
      .catch(() => {
        if (!request.signal.aborted) setDetail({ slug: remoteSlug, error: true });
      });
    return () => request.abort();
  }, [remoteSlug, revision]);

  const currentDetail = remoteSlug && detail?.slug === remoteSlug ? detail : null;

  useEffect(() => {
    document.title = isAdmin ? "Admin | " + portfolio.name : project ? project.name + " | " + portfolio.name : isWork ? "Work | " + portfolio.name : isContact ? "Contact | " + portfolio.name : isAbout ? portfolio.navLabels.about + " | " + portfolio.name : portfolio.name;
  }, [portfolio.name, portfolio.navLabels.about, project, isAdmin, isWork, isAbout, isContact]);

  if (isAdmin) return (
    <Suspense fallback={<main className="container">Loading dashboard…</main>}>
      <AdminPage />
    </Suspense>
  );

  if (isCaseStudy) return <>
    <Navbar portfolio={portfolio} />
    {update("Projects")}
    {tools}
    <CaseStudyPage galleryRevision={revision} copy={portfolio.projectLabels} project={currentDetail?.project || project} loading={loading || Boolean(remoteSlug && !currentDetail)} error={portfolioError || currentDetail?.error} backTo={fromWork || !project ? "#work" : featuredProjects.includes(project) ? "#projects" : "#more-projects"} />
  </>;

  if (isAbout) return <>
    <Navbar portfolio={portfolio} activePage="about" />
    {tools}
    {update("About page")}
    <AboutPage content={{ ...localPortfolio.aboutPage, ...portfolio.aboutPage }} avatarUrl={portfolio.avatarUrl} name={portfolio.name} />
    <AboutTimeline content={{ ...localPortfolio.aboutTimeline, ...portfolio.aboutTimeline }} editButton={update("About timeline", "Update timeline")} />
    {update("Footer")}
    <SiteFooter portfolio={portfolio} showContact={false} />
  </>;

  if (isContact) return <>
    <Navbar portfolio={portfolio} activePage="contact" />
    {update("Contact")}
    {tools}
    <ContactPage portfolio={portfolio} />
    {update("Footer")}
    <SiteFooter portfolio={portfolio} showContact={false} />
  </>;

  if (isWork) return <>
    <Navbar portfolio={portfolio} activePage="work" />
    {update("Projects and support")}{update("Projects", "Update projects")}
    {tools}
    <WorkPage copy={portfolio.projectLabels} projects={projects} intro={portfolio.work} loading={loading} error={portfolioError} />
    {update("Footer")}
    <SiteFooter portfolio={portfolio} />
  </>;

  return <>
    <Navbar portfolio={portfolio} />
    {tools}
    <main>
      <div className="page-divider">
        {update("Home")}{update("Profile", "Update profile")}
        <Hero portfolio={portfolio} />
        <ScrollReveal className="section-principles">
          {update("Principles")}
          <PortfolioPrinciples items={portfolio.principles} />
        </ScrollReveal>
      </div>
      <div className="section-projects">
        {update("Projects")}
        <Projects items={featuredProjects} loading={loading} error={portfolioError} copy={portfolio.projectLabels} />
      </div>
      <div className="section-projects">
        <MoreProjects items={projects.slice(homepageProjectCount)} copy={portfolio.projectLabels} />
      </div>
      <ScrollReveal className="home-band section-support">
        {update("Projects and support")}
        <ProjectSupport
          support={portfolio.support}
          formLabels={portfolio.formLabels}
          project={portfolio.projects.find(item => item.slug === portfolio.support.projectSlug)}
          emailUrl={portfolio.emailUrl}
        />
      </ScrollReveal>
      <div className="home-band section-testimonials">
        {update("Reviews")}
        <Testimonials items={portfolio.testimonials} copy={portfolio.reviewSection} />
      </div>
      <div className="home-band section-process">
        {update("Process")}
        <WorkProcess process={portfolio.process} />
      </div>
      <div className="home-band section-about">
        {update("About")}
        <About about={portfolio.about} name={portfolio.name} avatarUrl={portfolio.avatarUrl} resumeUrl={portfolio.resumeUrl} />
      </div>
    </main>
    {update("Footer")}
    <SiteFooter portfolio={portfolio} />
  </>;
}
