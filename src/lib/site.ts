export const site = {
  name: "Xeroura Technologies",
  legalName: "Xeroura Technologies Private Limited",
  tagline: "Humanising Intelligence, Powered by AI",
  description:
    "Xeroura Technologies is an AI software company for teams worldwide. We build production AI products, websites, mobile apps, and enterprise platforms — studio in Hyderabad, India.",
  email: "Connect@Xeroura.com",
  phone: "+91 92479 41982",
  cin: "U62010TS2026PTC214589",
  gstin: "36AAACX6356M1ZS",
  address: {
    lines: [
      "Xeroura Technologies Pvt Ltd",
      "Awfis N Heights, Level 6, Plot No 38, Phase 2",
      "HITEC City, Siddiq Nagar",
      "Hyderabad, Telangana 500081",
    ],
    lat: 17.451441,
    lng: 78.371071,
    /** Opens Google Maps (app or web) at the office pin */
    googleMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=17.451441%2C78.371071",
    /** Embedded preview (no API key); clicking the block uses `googleMapsUrl` */
    googleMapsEmbedUrl:
      "https://www.google.com/maps?q=17.451441%2C78.371071&z=17&output=embed",
  },
} as const;

export function mailtoHref(email: string = site.email) {
  return `mailto:${email}`;
}

export function telHref(phone: string = site.phone) {
  return `tel:${phone.replace(/\s/g, "")}`;
}

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/products", label: "Products" },
  { href: "/services", label: "Services" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
] as const;

export const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/xeroura_tech/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/xeroura/home/" },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61595160746667" },
] as const;
