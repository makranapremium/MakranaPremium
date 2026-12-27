import type { Data } from "./fields";
import type { Section } from "./blocks";
import privacy from "./privacy-default.json";

/**
 * The website's original content, moved out of the components. Used to fill the
 * CMS the first time, and as a fallback until that has happened.
 */
export interface DefaultPage { path: string; title: string; status: "published" | "draft"; system: boolean; sections: Section[]; seo: Data }

const s = (id: string, type: string, data: Data): Section => ({ id, type, enabled: true, data });
const img = (id: string) => `https://res.cloudinary.com/dhji69hny/image/upload/${id}`;

export const DEFAULT_PAGES: DefaultPage[] = [
  {
    path: "/", title: "Homepage", status: "published", system: true,
    seo: { metaTitle: "Makrana Premium - Marble Handicrafts and Makrana Marble", metaDescription: "Makrana Premium offers an exquisite collection of marble handicrafts and Makrana marble, renowned for their quality and craftsmanship.", ogDescription: "Discover the finest selection of marble handicrafts and Makrana marble at Makrana Premium. Perfect for home decor and artistic installations.", focusKeyword: "Makrana marble", secondaryKeywords: ["marble handicrafts", "white marble", "premium marble", "marble sculptures", "marble home decor"], priority: 1, changefreq: "weekly" },
    sections: [
      s("hero", "hero", {
        title: "Makrana", highlight: "Premium", text: "Experience the exceptional quality of **Makrana marble** that elevates the elegance of any space.", tagline: "Renowned worldwide for its pristine beauty.",
        image: "/bg.jpg", imageAlt: "Luxury Marble Showroom", primaryLabel: "Explore Collections", primaryUrl: "/collections", secondaryLabel: "Get Quote", secondaryUrl: "tel:+917976973338",
        stats: [{ icon: "users", value: "1000+", label: "Satisfied Clients" }, { icon: "award", value: "25+", label: "Years Experience" }, { icon: "clock", value: "24/7", label: "Expert Support" }],
      }),
      s("stats", "stats", {
        title: "Trusted by Thousands", highlight: "", text: "", theme: "light",
        items: [
          { icon: "users", value: "1000+", label: "Happy Clients", text: "Trusted by homeowners and architects" },
          { icon: "award", value: "25+", label: "Years Experience", text: "Decades of marble craftsmanship" },
          { icon: "gem", value: "500+", label: "Projects Completed", text: "From residential to commercial" },
          { icon: "clock", value: "24/7", label: "Expert Support", text: "Always here to help you" },
        ],
      }),
      s("about", "imageText", {
        badge: "About Our Legacy", title: "Elevating Marble", highlight: "Craftsmanship Since 2000",
        text: "At **Makrana Premium**, we blend heritage techniques with modern precision to create exquisite marble craftsmanship trusted for over two decades.\n\nFrom custom installations to intricate inlays, every creation reflects our commitment to **luxury, elegance, and durability**.",
        features: ["Heritage techniques with modern precision", "Premium quality Makrana marble", "Custom designs and installations", "Expert craftsmanship since 2000"],
        stats: [{ value: "25+", label: "Years" }, { value: "1000+", label: "Projects" }, { value: "100%", label: "Quality" }],
        primaryLabel: "Discover Our Collection", primaryUrl: "/collections", image: "/about.jpg", imageAlt: "Marble Handicraft", cardTitle: "Expert Team", cardText: "Master Craftsmen", imageSide: "right",
      }),
      s("collections", "collectionGrid", {
        badge: "Our Collections", title: "Discover Marble", highlight: "Elegance", text: "Explore our exquisite collections of handcrafted marble masterpieces. Each piece tells a story of traditional craftsmanship and timeless beauty from the heart of Makrana.",
        stats: [{ value: "10+", label: "Collections" }, { value: "500+", label: "Unique Pieces" }, { value: "25+", label: "Years Crafting" }],
        items: [
          { icon: "award", title: "Premium Quality", text: "Handpicked marble from the finest quarries of Makrana, ensuring exceptional quality." },
          { icon: "users", title: "Expert Craftsmanship", text: "Skilled artisans with generations of experience and attention to detail." },
          { icon: "sparkles", title: "Custom Designs", text: "Bespoke marble creations tailored to your vision and space." },
        ],
        source: "all", limit: 6, primaryLabel: "View All Collections", primaryUrl: "/collections",
      }),
      s("process", "process", {
        title: "Our Crafting", highlight: "Process", text: "From consultation to final installation, every step meets our highest standards of quality and craftsmanship.",
        items: [
          { icon: "message", title: "Consultation", text: "We discuss your vision, requirements, and preferences to understand your project needs." },
          { icon: "palette", title: "Design & Planning", text: "Our experts create detailed designs and select the perfect marble for your project." },
          { icon: "hammer", title: "Craftsmanship", text: "Master artisans carefully craft your marble pieces with precision and attention to detail." },
          { icon: "check", title: "Installation", text: "Professional installation ensures perfect placement and finishing of your marble masterpiece." },
        ],
      }),
      s("testimonials", "testimonials", { title: "What Our", highlight: "Clients Say", text: "Don't just take our word for it. Here's what our satisfied clients have to say about our work.", limit: 6 }),
      s("contact", "contact", {
        badge: "Enquire With Us", title: "Let's Create", highlight: "Something Timeless", text: "Looking for premium marble handicrafts, sculptures, slabs, or custom marble pieces? Share your requirements with us and our team will be happy to assist you.",
        formTitle: "Tell us what you're looking for", formText: "Whether you need marble handicrafts, sculptures, slabs, custom designs, or a bulk order, share your requirements and we'll get back to you shortly.", showMap: true,
      }),
    ],
  },
  {
    path: "/about", title: "About Us", status: "published", system: true,
    seo: { metaTitle: "About Makrana Premium - 25+ Years of Marble Craftsmanship Excellence | Rajasthan", metaDescription: "Learn about Makrana Premium's 25+ years of heritage in marble craftsmanship. From traditional techniques to modern precision, we're Rajasthan's trusted marble experts since 2000.", ogTitle: "About Makrana Premium - Heritage of Excellence in Marble Craftsmanship", focusKeyword: "marble craftsmanship", secondaryKeywords: ["about makrana premium", "makrana marble heritage", "rajasthan marble artisans"], priority: 0.8 },
    sections: [
      s("hero", "pageHero", {
        badge: "Our Story", title: "Crafting", highlight: "Excellence", subtitle: "Since 2000", text: "For over 25 years, Makrana Premium has been at the forefront of marble craftsmanship, transforming spaces with the timeless beauty of premium Makrana marble.",
        stats: [{ value: "25+", label: "Years" }, { value: "1000+", label: "Projects" }, { value: "500+", label: "Clients" }], primaryLabel: "Get in Touch", primaryUrl: "/contact", image: "/about.jpg", imageAlt: "Makrana Premium Craftsmen at Work", cardTitle: "25+ Years", cardText: "Experience",
      }),
      s("story", "story", {
        title: "Our Journey of", highlight: "Excellence",
        text: "Founded in 2000 by **Abdul Riyaz**, Makrana Premium began as a small family business with a simple vision: to share the extraordinary beauty of Makrana marble with the world while preserving traditional craftsmanship techniques.\n\nWhat started in a modest workshop has grown into one of Rajasthan's most trusted marble specialists, serving clients across India and beyond. Our commitment to quality, authenticity, and customer satisfaction has remained unchanged throughout our journey.\n\nToday, we combine **time-honored techniques** with modern precision to create marble masterpieces that stand the test of time. Every piece tells a story of dedication, skill, and the natural beauty of Makrana's finest marble.",
        stats: [{ value: "2000", label: "Founded" }, { value: "3rd Gen", label: "Family Business" }], image: "", imageAlt: "Makrana Premium Workshop", caption: "Makrana, Rajasthan",
      }),
      s("timeline", "timeline", {
        title: "Our Journey Through Time", highlight: "", text: "Key milestones that shaped our journey from a small family business to a leading marble craftsman",
        items: [
          { year: "2000", title: "Foundation", text: "Started as a small family business with a passion for marble craftsmanship" },
          { year: "2005", title: "First Major Project", text: "Completed our first luxury hotel marble installation" },
          { year: "2010", title: "Expansion", text: "Expanded operations and established our premium showroom" },
          { year: "2015", title: "Recognition", text: "Received industry recognition for excellence in marble craftsmanship" },
          { year: "2020", title: "Digital Presence", text: "Launched online presence to serve customers globally" },
          { year: "2025", title: "25 Years Strong", text: "Celebrating 25 years of excellence with 1000+ satisfied customers" },
        ],
      }),
      s("why", "whyChooseUs", {
        title: "Our Core Values", highlight: "", text: "The principles that guide everything we do and define who we are as craftsmen",
        items: [
          { icon: "award", title: "Excellence", text: "We never compromise on quality and always strive for perfection in every piece we create." },
          { icon: "heart", title: "Passion", text: "Our love for marble craftsmanship drives us to create beautiful, timeless pieces." },
          { icon: "users", title: "Trust", text: "Building lasting relationships with our clients through transparency and reliability." },
          { icon: "gem", title: "Innovation", text: "Blending traditional techniques with modern technology for superior results." },
        ],
      }),
      s("team", "team", {
        title: "Meet Our Expert Team", highlight: "", text: "The skilled craftsmen and professionals behind every masterpiece",
        items: [
          { name: "Abdul Riyaz", role: "Founder & Master Craftsman", experience: "25+ Years", image: "", text: "Visionary leader with deep expertise in traditional marble craftsmanship" },
          { name: "Mohammed Ali", role: "Design Specialist", experience: "15+ Years", image: "", text: "Creative designer specializing in custom marble installations" },
          { name: "Rajesh Kumar", role: "Quality Manager", experience: "12+ Years", image: "", text: "Ensures every piece meets our highest quality standards" },
        ],
      }),
      s("achievements", "stats", {
        title: "Our Achievements", highlight: "", text: "Numbers that reflect our commitment to excellence and customer satisfaction", theme: "dark",
        items: [
          { icon: "trophy", value: "1000+", label: "Projects Completed", text: "Successfully delivered projects across residential and commercial sectors" },
          { icon: "star", value: "25+", label: "Years Experience", text: "Quarter-century of expertise in marble craftsmanship" },
          { icon: "users", value: "500+", label: "Happy Clients", text: "Satisfied customers who trust our quality and service" },
          { icon: "award", value: "100%", label: "Quality Guarantee", text: "Every piece backed by our commitment to excellence" },
        ],
      }),
      s("cta", "cta", { title: "Ready to Start Your Project?", highlight: "", text: "Let our experienced team bring your vision to life with premium Makrana marble craftsmanship.", primaryLabel: "Get Free Consultation", primaryUrl: "/contact", secondaryLabel: "View Our Work", secondaryUrl: "/collections" }),
    ],
  },
  {
    path: "/contact", title: "Contact Page", status: "published", system: true,
    seo: { metaTitle: "Contact Makrana Premium - Get Quote for Premium Marble | Makrana, Rajasthan", metaDescription: "Contact Makrana Premium for premium marble consultation, custom quotes, and expert craftsmanship. Located in Makrana, Rajasthan. Call +91 79769 73338 or visit our showroom.", focusKeyword: "premium marble", secondaryKeywords: ["contact makrana premium", "marble quote rajasthan", "marble showroom makrana"], priority: 0.8 },
    sections: [s("contact", "contactPage", {
      badge: "Enquire About Our Marble", title: "Let's Talk About", highlight: "Marble", text: "Looking for premium marble handicrafts, sculptures, slabs, or custom marble pieces? Send us your enquiry and our team will be happy to assist you.", features: ["Premium Marble", "Handcrafted Products", "Custom Enquiries"],
      formTitle: "Let's talk about marble", formText: "Have a question about our marble handicrafts, sculptures, slabs, or custom work? Send us your enquiry and our team will get back to you shortly.", infoTitle: "Let's talk marble", infoText: "Have a question about our marble products? Reach us by phone, email, or visit our showroom in Makrana.",
      showMap: true, mapTitle: "Visit our marble showroom", mapText: "Visit us in Makrana to explore our collection of marble handicrafts, sculptures, slabs, and other handcrafted marble products.", faqTitle: "Frequently Asked Questions", faqText: "Quick answers about our marble products and enquiries.", faqCategory: "",
    })],
  },
  {
    path: "/collections", title: "Collections Listing", status: "published", system: true,
    seo: { metaTitle: "Marble Collections | Premium Makrana Marble Handicrafts", metaDescription: "Explore exclusive Makrana marble collections featuring handcrafted marble handicrafts, decorative marble items, and timeless artistic creations from Rajasthan, India.", focusKeyword: "marble collections", secondaryKeywords: ["Makrana marble collections", "handcrafted marble products"], priority: 0.9, changefreq: "weekly" },
    sections: [s("header", "listingHeader", {
      badge: "Explore Our Collections", title: "Discover Timeless", highlight: "Marble Creations", text: "Immerse yourself in our curated collections of finely crafted marble designs. Each piece embodies artistic mastery and an unyielding commitment to quality.",
      stats: [{ value: "50+", label: "Unique Collections" }, { value: "500+", label: "Handcrafted Pieces" }, { value: "25+", label: "Years of Excellence" }], ctaTitle: "Ready to Create Something Beautiful?", ctaText: "Let our master craftsmen bring your vision to life with premium Makrana marble. Contact us for custom designs and consultations.",
    })],
  },
  {
    path: "/blogs", title: "Blog Home", status: "published", system: true,
    seo: { metaTitle: "Makrana Marble Blog | Guides, Design Ideas & Marble Insights", metaDescription: "Explore the world of Makrana marble through expert guides, marble slab insights, selection tips, pricing information, interior design inspiration, marble articles, and craftsmanship stories from Rajasthan.", focusKeyword: "Makrana marble", secondaryKeywords: ["marble slab guide", "marble design ideas", "marble care tips"], priority: 0.6, changefreq: "weekly" },
    sections: [s("header", "listingHeader", { badge: "Marble Journal", title: "Explore the World of", highlight: "Makrana Marble", text: "Discover marble guides, slab insights, design inspiration, care tips, and stories from the world of premium marble.", stats: [], ctaTitle: "", ctaText: "" })],
  },
  {
    path: "/blogs/marble-slabs", title: "Blog: Marble Slabs", status: "published", system: true,
    seo: { metaTitle: "Marble Slabs Guide | Makrana Premium", metaDescription: "Explore our guides, ideas, and expert insights about marble slabs, finishes, applications, maintenance, and selection.", priority: 0.5, changefreq: "weekly" },
    sections: [s("header", "listingHeader", { badge: "", title: "Marble Slabs", highlight: "", text: "Explore our guides, ideas, and expert insights about marble slabs, finishes, applications, maintenance, and selection.", stats: [], ctaTitle: "", ctaText: "" })],
  },
  {
    path: "/blogs/marble-articles", title: "Blog: Marble Articles", status: "published", system: true,
    seo: { metaTitle: "Marble Articles & Inspiration | Makrana Premium", metaDescription: "Discover helpful articles, marble inspiration, craftsmanship insights, and everything you need to know about Makrana marble.", priority: 0.5, changefreq: "weekly" },
    sections: [s("header", "listingHeader", { badge: "", title: "Marble Articles", highlight: "", text: "Discover helpful articles, marble inspiration, craftsmanship insights, and everything you need to know about Makrana marble.", stats: [], ctaTitle: "", ctaText: "" })],
  },
  {
    path: "/gallery", title: "Gallery", status: "published", system: true,
    seo: { metaTitle: "Marble Gallery | Makrana Premium", metaDescription: "See photos of Makrana Premium marble tables, slabs, crafts, fireplaces, fountains, flooring and wash basins made in Makrana, Rajasthan.", focusKeyword: "marble gallery", priority: 0.6 },
    sections: [
      s("hero", "pageHero", { badge: "Our Work", title: "Marble", highlight: "Gallery", subtitle: "", text: "A closer look at our marble pieces.", stats: [], primaryLabel: "", primaryUrl: "", image: "", imageAlt: "", cardTitle: "", cardText: "" }),
      s("gallery", "gallery", {
        title: "", highlight: "", text: "",
        images: [
          { url: img("v1768579966/makrana-premium/zbe2vm5z0evj2ax7ma7v.png"), alt: "Luxury marble table" },
          { url: img("v1742985650/makrana-premium/if9uefk6p31kj0memugs.jpg"), alt: "Marble slab" },
          { url: img("v1746954452/makrana-premium/bp3bbblnkzx4fxmoboat.jpg"), alt: "Marble crafts" },
          { url: img("v1753005288/makrana-premium/qdyzmernbbcgso0sr7av.jpg"), alt: "Marble fireplace" },
          { url: img("v1753004908/makrana-premium/tq7j94qvnwtrmiblzwpl.jpg"), alt: "Marble fountain and flooring" },
          { url: img("v1742984541/makrana-premium/bzqfbgzkdtwnn6tbztru.jpg"), alt: "Marble wash basin" },
        ],
      }),
    ],
  },
  {
    path: "/services", title: "Our Services", status: "draft", system: false,
    seo: { priority: 0.7 },
    sections: [
      s("hero", "pageHero", { badge: "Our Services", title: "Marble", highlight: "Services", subtitle: "", text: "", stats: [], primaryLabel: "Send an Enquiry", primaryUrl: "/contact", image: "", imageAlt: "", cardTitle: "", cardText: "" }),
      s("services", "whyChooseUs", { title: "What We Do", highlight: "", text: "", items: [["ruler", "Custom Marble Cutting"], ["hammer", "Installation Services"], ["palette", "Design Consultation"], ["check", "Quality Assurance"], ["shield", "Maintenance Support"]].map(([icon, title]) => ({ icon, title, text: "" })) }),
    ],
  },
  {
    path: "/privacy-policy", title: "Privacy Policy", status: "published", system: true,
    seo: { metaTitle: "Privacy Policy | Makrana Premium", metaDescription: "Read the Makrana Premium Privacy Policy to understand how we collect, use, protect, and manage your personal information.", priority: 0.3, changefreq: "yearly" },
    sections: [s("policy", "policy", { badge: "Legal & Privacy", title: "Privacy Policy", text: "Your privacy matters to us. This policy explains how Makrana Premium handles information when you visit our website or contact us about our marble articles and handicrafts.", updated: "September 06, 2026", intro: privacy.intro, items: privacy.sections })],
  },
];

export const DEFAULT_TESTIMONIALS = [
  { name: "Rajesh Kumar", role: "Architect", text: "Makrana Premium delivered exceptional quality marble for our luxury hotel project. Their craftsmanship is unmatched.", rating: 5 },
  { name: "Priya Sharma", role: "Interior Designer", text: "The attention to detail and quality of their marble work exceeded our expectations. Highly recommended for premium projects.", rating: 5 },
  { name: "Mohammed Ali", role: "Homeowner", text: "Beautiful marble installation for our home. The team was professional and the quality is outstanding.", rating: 5 },
].map((x, i) => ({ ...x, image: "", product: "", order: i, status: "published" }));

export const DEFAULT_FAQS = [
  { question: "What types of marble products do you offer?", answer: "We offer marble handicrafts, sculptures, statues, slabs, tiles, decorative pieces, and custom-made marble products." },
  { question: "Do you offer custom marble designs?", answer: "Yes. We can create custom marble handicrafts, sculptures, decorative pieces, and other products based on your design and requirements." },
  { question: "Do you accept bulk and wholesale orders?", answer: "Yes. We welcome bulk, wholesale, and commercial enquiries. Contact us with your required product and quantity for pricing and availability." },
  { question: "Can you arrange delivery outside Makrana?", answer: "Share your delivery location and requirements with us, and our team can provide details about available delivery and shipping options." },
].map((x, i) => ({ ...x, category: "General", order: i, status: "published" }));
