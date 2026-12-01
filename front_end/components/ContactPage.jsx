import React from "react";
import { Box, Button, Link, Typography } from "@mui/material";
import { safeUrl } from "../content.js";
import ContactForm from "./ContactForm.jsx";

const columns = {
  display: "grid",
  gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(16rem, 25%)" },
  gap: { xs: 3, md: 6 },
};

function ContactRows({ items, stacked = false }) {
  return (
    <Box component="dl" sx={{ m: 0, borderTop: "1px solid #8d8b86" }}>
      {items.map(([label, value, href]) => (
        <Box key={label} sx={{ display: "flex", flexDirection: stacked ? "column" : "row", justifyContent: "space-between", gap: stacked ? 0.5 : 1.5, py: 1.15, borderBottom: "1px solid #d5d5d3", fontSize: ".8125rem" }}>
          <Box component="dt" sx={{ color: stacked ? "var(--text)" : "var(--muted)", fontWeight: stacked ? 700 : 400 }}>{label}</Box>
          <Box component="dd" sx={{ m: 0, textAlign: stacked ? "start" : "right", fontWeight: stacked ? 400 : 600, lineHeight: 1.5, overflowWrap: "anywhere" }}>
            {href ? <Link href={href} color="inherit" underline="hover">{value}</Link> : value}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export default function ContactPage({ portfolio }) {
  const { contact, footer, name, emailUrl, messageUrl } = portfolio;
  const email = safeUrl(emailUrl, ["mailto:"]);
  const whatsapp = safeUrl(messageUrl);
  const linkedin = safeUrl(footer.linkedinUrl);
  const github = safeUrl(footer.githubUrl);
  const direct = [
    ["Email", email?.slice(7).split("?")[0], email],
    ["WhatsApp", contact.whatsappLabel, whatsapp],
    ["LinkedIn", name, linkedin],
    ["GitHub", github?.split("/").filter(Boolean).at(-1), github],
  ].filter(([, , href]) => href);

  const rates = [
    [contact.locationLabel, contact.location],
    [contact.buildLabel, contact.buildPrice],
    [contact.supportLabel, contact.supportPrice],
  ];

  return (
    <Box component="main" className="container" sx={{ pt: { xs: 2.5, md: 4 }, pb: { xs: 4, md: 6 } }}>
      <Typography sx={{ fontSize: ".8125rem", pb: 1.5, borderBottom: "1px solid #8d8b86", color: "var(--muted)" }}>
        <Link href="#" color="inherit">{name}</Link> {"\u2014"} Contact
      </Typography>
      <Box component="header" sx={{ ...columns, pt: { xs: 3, md: 4 }, pb: { xs: 4, md: 6 } }}>
        <Box>
          <Typography component="h1" sx={{ fontSize: { xs: "2.1rem", md: "3rem" }, fontWeight: 750, lineHeight: 1.1, letterSpacing: "-.035em", maxWidth: "24ch" }}>
            {contact.title}
          </Typography>
          <Typography sx={{ mt: 2, color: "var(--muted)", maxWidth: "48ch", lineHeight: 1.65 }}>{contact.description}</Typography>
        </Box>
        <Box>
          <ContactRows items={rates} stacked />
          <Typography sx={{ mt: 1.75, lineHeight: 1.55, fontSize: ".8125rem", color: "var(--muted)" }}>{contact.pricingNote}</Typography>
        </Box>
      </Box>
      <Box component="section" aria-labelledby="contact-form-title" sx={{ ...columns, borderTop: "1px solid #8d8b86", pt: 3.5 }}>
        <Box>
          <Typography id="contact-form-title" component="h2" sx={{ fontSize: "1.25rem", fontWeight: 700 }}>{contact.formTitle}</Typography>
          <Typography sx={{ mt: 0.5, fontSize: ".875rem", color: "var(--muted)" }}>{contact.formDescription === "Fill this in to open an email draft with your message." ? "Leave your WhatsApp number so I can reply." : contact.formDescription}</Typography>
          <ContactForm copy={portfolio.formLabels} id="contact-page-form" draftLayout />
        </Box>
        {direct.length > 0 && (
          <Box component="aside" aria-label="Direct contact">
            <Typography sx={{ mb: 1.25, fontFamily: "monospace", fontSize: ".75rem", letterSpacing: ".12em" }}>{contact.directTitle}</Typography>
            <ContactRows items={direct} />
            {whatsapp && <Button fullWidth variant="outlined" href={whatsapp} sx={{ mt: 2, color: "var(--text)", borderColor: "#d5d5d3", textTransform: "none" }}>{contact.whatsappButton}</Button>}
          </Box>
        )}
      </Box>
    </Box>
  );
}
