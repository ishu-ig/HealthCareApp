import "@/app/globals.css";
import MasterLayout from "./MasterLayout";

// TODO: replace with your real production domain
const SITE_URL = "https://healthcare.example.com";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#06A3DA",
};

export const metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "HealthCare — Doctors, Medicines, Lab Tests & Blood Bank",
    template: "%s | HealthCare",
  },

  description:
    "NABH accredited healthcare network. Book doctor and nurse appointments, video consultations, order medicines and lab tests, find blood donors, and get 24/7 emergency ambulance support.",

  keywords: [
    "HealthCare",
    "Book Doctor Appointment",
    "Online Doctor Consultation",
    "Tele-Consult",
    "Nurse at Home",
    "Order Medicines Online",
    "Lab Test Booking",
    "Blood Bank",
    "Find Blood Donor",
    "Emergency Ambulance",
    "NABH Accredited Hospital",
  ],

  authors: [{ name: "HealthCare" }],
  creator: "HealthCare",
  publisher: "HealthCare",

  openGraph: {
    type: "website",
    url: SITE_URL,
    title: "HealthCare — Doctors, Medicines, Lab Tests & Blood Bank",
    description:
      "Book appointments, consult doctors online, order medicines and lab tests, find blood, and call an ambulance — all in one place.",
    siteName: "HealthCare",
    images: [{ url: "/img/logo.png", width: 800, height: 800, alt: "HealthCare Logo" }],
  },

  twitter: {
    card: "summary_large_image",
    title: "HealthCare — Doctors, Medicines, Lab Tests & Blood Bank",
    description: "Trusted, NABH accredited care — appointments, pharmacy, blood bank and 24/7 emergency support.",
    images: ["/img/logo.png"],
  },

  icons: {
    icon: [
      { url: "/img/logo.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    apple: "/img/logo.png",
    shortcut: "/favicon.ico",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        {/* JSON-LD Structured Data for Healthcare SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Hospital",
              name: "HealthCare",
              image: `${SITE_URL}/img/logo.png`,
              url: SITE_URL,
              telephone: "+91-9875643210",
              priceRange: "₹₹",
              isAcceptingNewPatients: true,
              medicalSpecialty: ["GeneralPractice", "Cardiovascular", "Pediatric", "Obstetric", "Emergency"],
              availableService: [
                { "@type": "MedicalProcedure", name: "Doctor & Nurse Appointments" },
                { "@type": "MedicalTest", name: "Pathology & Diagnostic Lab Tests" },
                { "@type": "MedicalTherapy", name: "Tele-Consultation" },
              ],
              // TODO: replace with your real address
              address: {
                "@type": "PostalAddress",
                streetAddress: "Your Street Address",
                addressLocality: "Your City",
                addressRegion: "Your State",
                postalCode: "000000",
                addressCountry: "IN",
              },
              // Open 24/7 (emergency + helpline)
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
                  opens: "00:00",
                  closes: "23:59",
                },
              ],
            }),
          }}
        />

        {/* Google Fonts — Outfit (headings) + DM Sans (body), same as the Navbar */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        {/* Font Awesome — the Navbar uses fa-* icon classes */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
      </head>

      <body className="antialiased font-dm bg-[#F7FBFF] text-[#0B1F3F] selection:bg-[#06A3DA] selection:text-white">
        <MasterLayout>{children}</MasterLayout>
      </body>
    </html>
  );
}