import fs from 'fs';
import path from 'path';

// SEO Configuration for Cybaem Tech
const seoConfig = {
    "/": {
        title: "Cybaem Tech | IT Services, Cybersecurity & Digital Marketing in Pune",
        description: "Cybaem Tech delivers IT infrastructure, cybersecurity, cloud solutions, digital marketing, AMC, Microsoft 365, networking, remote IT support and managed services in Pune.",
        keywords: "Cybaem Tech, IT company Pune, cybersecurity services, cloud solutions, digital marketing Pune, managed IT services",
        canonical: "https://www.cybaemtech.com/",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "website",
        twitterTitle: "Cybaem Tech | IT Services, Cybersecurity & Digital Marketing in Pune",
        twitterDescription: "IT infrastructure, cybersecurity, cloud, digital marketing, AMC and managed services for growing businesses.",
        schemas: []
    },
    "/about": {
        title: "About Cybaem Tech | IT Services Company in Pune",
        description: "Learn about Cybaem Tech - Your trusted IT & Digital Solutions Partner in Pune offering comprehensive technology services.",
        keywords: "about Cybaem Tech, IT company Pune, technology services, IT solutions",
        canonical: "https://www.cybaemtech.com/about",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "website",
        twitterTitle: "About Cybaem Tech | IT Services Company",
        twitterDescription: "Your trusted IT & Digital Solutions Partner in Pune.",
        schemas: []
    },
    "/contact": {
        title: "Contact Cybaem Tech | IT Services in Pune",
        description: "Get in touch with Cybaem Tech for IT infrastructure, cybersecurity, cloud solutions, and digital marketing services in Pune.",
        keywords: "contact Cybaem Tech, IT services Pune, get quote, IT support",
        canonical: "https://www.cybaemtech.com/contact",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "website",
        twitterTitle: "Contact Cybaem Tech | IT Services",
        twitterDescription: "Reach out for IT infrastructure, cybersecurity, and digital marketing services.",
        schemas: []
    },
    "/careers": {
        title: "Careers at Cybaem Tech | Join Our IT Team in Pune",
        description: "Explore career opportunities at Cybaem Tech. Join our dynamic team of IT professionals in Pune.",
        keywords: "Cybaem Tech careers, IT jobs Pune, technology careers, job openings",
        canonical: "https://www.cybaemtech.com/careers",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "website",
        twitterTitle: "Careers at Cybaem Tech",
        twitterDescription: "Join our dynamic IT team in Pune.",
        schemas: []
    },
    "/ai-data-analytics": {
        title: "AI & Data Analytics Services | Cybaem Tech Pune",
        description: "Transform your business with AI and data analytics solutions from Cybaem Tech. Advanced analytics, machine learning, and business intelligence services.",
        keywords: "AI services Pune, data analytics, machine learning, business intelligence, data science",
        canonical: "https://www.cybaemtech.com/ai-data-analytics",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "article",
        twitterTitle: "AI & Data Analytics Services | Cybaem Tech",
        twitterDescription: "Advanced AI and data analytics solutions for your business.",
        schemas: []
    },
    "/cloud-solutions": {
        title: "Cloud Solutions | Azure, AWS & Google Cloud | Cybaem Tech",
        description: "Comprehensive cloud solutions including Azure, AWS, and Google Cloud migration, management, and optimization services in Pune.",
        keywords: "cloud solutions Pune, Azure migration, AWS services, Google Cloud, cloud computing",
        canonical: "https://www.cybaemtech.com/cloud-solutions",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "article",
        twitterTitle: "Cloud Solutions | Cybaem Tech",
        twitterDescription: "Azure, AWS, and Google Cloud migration and management services.",
        schemas: []
    },
    "/computer-amc-services": {
        title: "Computer AMC Services | Annual Maintenance Contract | Cybaem Tech",
        description: "Comprehensive computer AMC services in Pune. Annual maintenance contracts for desktops, laptops, servers, and IT infrastructure.",
        keywords: "computer AMC Pune, annual maintenance contract, IT AMC services, computer maintenance",
        canonical: "https://www.cybaemtech.com/computer-amc-services",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "article",
        twitterTitle: "Computer AMC Services | Cybaem Tech",
        twitterDescription: "Comprehensive annual maintenance contracts for your IT infrastructure.",
        schemas: []
    },
    "/cybersecurity-services": {
        title: "Cybersecurity Services | VAPT & SOC Monitoring | Cybaem Tech",
        description: "Advanced cybersecurity services including VAPT, SOC monitoring, security audits, and compliance solutions in Pune.",
        keywords: "cybersecurity Pune, VAPT services, SOC monitoring, security audit, penetration testing",
        canonical: "https://www.cybaemtech.com/cybersecurity-services",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "article",
        twitterTitle: "Cybersecurity Services | Cybaem Tech",
        twitterDescription: "VAPT, SOC monitoring, and comprehensive security solutions.",
        schemas: []
    },
    "/digital-marketing": {
        title: "Digital Marketing Services | SEO, PPC & Social Media | Cybaem Tech",
        description: "Complete digital marketing services including SEO, PPC advertising, social media marketing, and content marketing in Pune.",
        keywords: "digital marketing Pune, SEO services, PPC advertising, social media marketing, content marketing",
        canonical: "https://www.cybaemtech.com/digital-marketing",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "article",
        twitterTitle: "Digital Marketing Services | Cybaem Tech",
        twitterDescription: "SEO, PPC, and social media marketing services to grow your business.",
        schemas: []
    },
    "/enterprise-solutions": {
        title: "Enterprise IT Solutions | Business Technology Services | Cybaem Tech",
        description: "Comprehensive enterprise IT solutions for large organizations. Custom software, ERP, CRM, and business process automation.",
        keywords: "enterprise solutions, business IT services, ERP solutions, CRM systems, enterprise software",
        canonical: "https://www.cybaemtech.com/enterprise-solutions",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "article",
        twitterTitle: "Enterprise IT Solutions | Cybaem Tech",
        twitterDescription: "Comprehensive technology solutions for large organizations.",
        schemas: []
    },
    "/industries": {
        title: "Industries We Serve | IT Solutions Across Sectors | Cybaem Tech",
        description: "Cybaem Tech serves diverse industries including healthcare, manufacturing, retail, education, and professional services with tailored IT solutions.",
        keywords: "IT solutions by industry, healthcare IT, manufacturing technology, retail IT solutions",
        canonical: "https://www.cybaemtech.com/industries",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "website",
        twitterTitle: "Industries We Serve | Cybaem Tech",
        twitterDescription: "Tailored IT solutions across multiple industries.",
        schemas: []
    },
    "/it-augmentation": {
        title: "IT Staff Augmentation | Skilled IT Professionals | Cybaem Tech",
        description: "IT staff augmentation services in Pune. Hire skilled developers, engineers, and IT professionals for your projects.",
        keywords: "IT staff augmentation, hire IT professionals, IT staffing, developer hiring, IT resources",
        canonical: "https://www.cybaemtech.com/it-augmentation",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "article",
        twitterTitle: "IT Staff Augmentation | Cybaem Tech",
        twitterDescription: "Skilled IT professionals for your business needs.",
        schemas: []
    },
    "/leadership": {
        title: "Leadership Team | Meet Our Experts | Cybaem Tech",
        description: "Meet the leadership team at Cybaem Tech. Experienced professionals driving innovation and excellence in IT services.",
        keywords: "Cybaem Tech leadership, management team, IT experts, company leaders",
        canonical: "https://www.cybaemtech.com/leadership",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "website",
        twitterTitle: "Leadership Team | Cybaem Tech",
        twitterDescription: "Meet our experienced leadership team.",
        schemas: []
    },
    "/life-at-cybaemtech": {
        title: "Life at Cybaem Tech | Company Culture & Benefits",
        description: "Discover life at Cybaem Tech. Learn about our company culture, employee benefits, work environment, and team celebrations.",
        keywords: "Cybaem Tech culture, employee benefits, work life balance, company culture, team environment",
        canonical: "https://www.cybaemtech.com/life-at-cybaemtech",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "website",
        twitterTitle: "Life at Cybaem Tech",
        twitterDescription: "Discover our company culture and employee benefits.",
        schemas: []
    },
    "/managed-services": {
        title: "Managed IT Services | 24/7 Support & Monitoring | Cybaem Tech",
        description: "Comprehensive managed IT services with 24/7 monitoring, proactive support, and complete infrastructure management in Pune.",
        keywords: "managed IT services Pune, 24/7 IT support, IT monitoring, proactive maintenance, IT management",
        canonical: "https://www.cybaemtech.com/managed-services",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "article",
        twitterTitle: "Managed IT Services | Cybaem Tech",
        twitterDescription: "24/7 monitoring and proactive IT support for your business.",
        schemas: []
    },
    "/resources": {
        title: "IT Resources & Knowledge Base | Cybaem Tech",
        description: "Browse IT resources, guides, whitepapers, and knowledge base articles from Cybaem Tech experts.",
        keywords: "IT resources, technology guides, IT knowledge base, tech articles, IT best practices",
        canonical: "https://www.cybaemtech.com/resources",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "website",
        twitterTitle: "IT Resources & Knowledge Base | Cybaem Tech",
        twitterDescription: "Expert IT resources and guides for your business.",
        schemas: []
    },
    "/trialdata": {
        title: "Trial Data | Cybaem Tech",
        description: "Trial data and testing information for Cybaem Tech services.",
        keywords: "trial data, testing, demo, Cybaem Tech trial",
        canonical: "https://www.cybaemtech.com/trialdata",
        ogImage: "https://www.cybaemtech.com/lovable-uploads/77cb2418-56bd-44ad-8bfd-3651e3cdb2c0.png",
        ogType: "website",
        twitterTitle: "Trial Data | Cybaem Tech",
        twitterDescription: "Trial and testing information.",
        schemas: []
    }
};

const routes = [
    { path: '', route: '/' },
    { path: 'about', route: '/about' },
    { path: 'contact', route: '/contact' },
    { path: 'careers', route: '/careers' },
    { path: 'ai-data-analytics', route: '/ai-data-analytics' },
    { path: 'cloud-solutions', route: '/cloud-solutions' },
    { path: 'computer-amc-services', route: '/computer-amc-services' },
    { path: 'cybersecurity-services', route: '/cybersecurity-services' },
    { path: 'digital-marketing', route: '/digital-marketing' },
    { path: 'enterprise-solutions', route: '/enterprise-solutions' },
    { path: 'industries', route: '/industries' },
    { path: 'it-augmentation', route: '/it-augmentation' },
    { path: 'leadership', route: '/leadership' },
    { path: 'life-at-cybaemtech', route: '/life-at-cybaemtech' },
    { path: 'managed-services', route: '/managed-services' },
    { path: 'resources', route: '/resources' },
    { path: 'trialdata', route: '/trialdata' }
];

function generateHTML(routeConfig, path) {
    return `<!doctype html>
<html lang="en">
  <head>
    <script type="module">import { injectIntoGlobalHook } from "/@react-refresh";
injectIntoGlobalHook(window);
window.$RefreshReg$ = () => {};
window.$RefreshSig$ = () => (type) => type;</script>

    <script type="module" src="/@vite/client"></script>

    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <link rel="icon" href="/lovable-uploads/cicon.ico" sizes="any">
    
    <!-- Primary Meta Tags -->
    <title>${routeConfig.title}</title>
    <meta name="title" content="${routeConfig.title}">
    <meta name="description" content="${routeConfig.description}">
    <meta name="keywords" content="${routeConfig.keywords}">
    <meta name="robots" content="index, follow">
    <meta name="author" content="Cybaem Tech">
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="${routeConfig.ogType}">
    <meta property="og:url" content="${routeConfig.canonical}">
    <meta property="og:title" content="${routeConfig.title}">
    <meta property="og:description" content="${routeConfig.description}">
    <meta property="og:image" content="${routeConfig.ogImage}">
    <meta property="og:site_name" content="Cybaem Tech">
    
    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="${routeConfig.canonical}">
    <meta property="twitter:title" content="${routeConfig.twitterTitle}">
    <meta property="twitter:description" content="${routeConfig.twitterDescription}">
    <meta property="twitter:image" content="${routeConfig.ogImage}">
    
    <!-- Geo Tags -->
    <meta name="geo.region" content="IN-MH">
    <meta name="geo.placename" content="Pune">
    <meta name="geo.position" content="18.5204;73.8567">
    <meta name="ICBM" content="18.5204, 73.8567">
    
    <!-- Canonical URL -->
    <link rel="canonical" href="${routeConfig.canonical}">
    
    <!-- Alternate Links -->
    <link rel="alternate" hreflang="en" href="${routeConfig.canonical}">
    <link rel="alternate" hreflang="x-default" href="${routeConfig.canonical}">
    
    ${routeConfig.schemas && routeConfig.schemas.length > 0 ? routeConfig.schemas.map(schema =>
        `<!-- JSON-LD Schema: ${schema['@type']} -->
    <script type="application/ld+json">
${JSON.stringify(schema, null, 6)}
    </script>`).join('\n    ') : ''}
  </head>
  <body>
    <div id="root"></div>
    
    <!-- Google Analytics -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-NHQ9K2Z6NB"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-NHQ9K2Z6NB', {
        'send_page_view': true,
        'enhanced_measurement': true
      });
      gtag('config', 'G-H9RF346Q2X', {
        'send_page_view': true,
        'enhanced_measurement': true
      });
    </script>
    
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;
}

// Generate HTML files for each route directly in dist folder
routes.forEach(({ path, route }) => {
    const routeConfig = seoConfig[route];
    if (!routeConfig) {
        console.log(`No config found for route: ${route}`);
        return;
    }

    const html = generateHTML(routeConfig, path);
    const filename = path === '' ? 'index.html' : `${path}.html`;
    const outputPath = `dist/${filename}`;

    fs.writeFileSync(outputPath, html);
    console.log(`Generated: ${outputPath} with title: ${routeConfig.title}`);
});

console.log('\n✅ Static HTML files generated successfully for Cybaem Tech in dist folder!');
console.log('These files will show proper meta tags in page source (Ctrl+U)');