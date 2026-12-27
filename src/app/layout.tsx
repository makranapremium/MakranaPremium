import type { Metadata } from "next";
import { Geist, Geist_Mono, Poppins } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";
import WhatsAppContact from "@/components/utils/whatsapp";
import Script from "next/script";
import SiteChrome, { CountView } from "@/components/site-chrome";
import { getCollections, getSettings } from "@/cms/server/store";
import { waHref } from "@/cms/settings";

const poppins = Poppins({
  weight: ["300", "400", "500", "600"],
  subsets: ["latin"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { general, seo } = await getSettings();
  return {
    metadataBase: new URL(general.siteUrl),
    title: seo.defaultTitle,
    description: seo.defaultDescription,
    ...(seo.googleVerification ? { verification: { google: seo.googleVerification } } : {}),
    ...(general.favicon ? { icons: { icon: general.favicon } } : {}),
    ...(seo.indexSite === false ? { robots: "noindex, nofollow" } : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [{ general, header, footer, business, integrations }, collections] = await Promise.all([getSettings(), getCollections()]);
  const menu = collections.filter((c) => c.inMenu !== false).map(({ name, slug }) => ({ name, slug }));
  const { gaId, gtmId } = integrations;

  return (
    <html lang={general.language || "en"}>
      <body
        className={`${poppins.className} ${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SiteChrome>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
          <Header header={header} logo={header.logo || general.logo} phone={business.phone} gst={header.showGst ? business.gst : ""} collections={menu} />
          <CountView />
          {gtmId && <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}</Script>}
          {gaId && (
            <>
              <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
              <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}</Script>
            </>
          )}
        </SiteChrome>
        <main id="main" className="flex-1 flex flex-col">{children}</main>
        <SiteChrome>
          {header.whatsappEnabled && business.whatsapp && <WhatsAppContact name={business.name} logo={general.logo} href={waHref(business.whatsapp, header.whatsappText)} />}
          <Footer footer={footer} business={business} collections={menu} />
        </SiteChrome>
        <Toaster />
      </body>
    </html>
  );
}
