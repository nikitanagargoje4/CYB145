// vite-prerender script for static meta tags
import fs from 'fs';
import path from 'path';


// List of all HTML files and their routes
const routes = [
  { path: '/', file: 'index.html' },
  { path: '/about', file: 'about.html' },
  { path: '/contact', file: 'contact.html' },
  { path: '/careers', file: 'Careers.html' },
  { path: '/ai-data-analytics', file: 'AIDataAnalytics.html' },
  { path: '/cloud-solutions', file: 'CloudSolutions.html' },
  { path: '/computer-amc-services', file: 'ComputerAMCServices.html' },
  { path: '/cybersecurity-services', file: 'CybersecurityServices.html' },
  { path: '/digital-marketing', file: 'DigitalMarketing.html' },
  { path: '/enterprise-solutions', file: 'EnterpriseSolutions.html' },
  { path: '/industries', file: 'Industries.html' },
  { path: '/it-augmentation', file: 'ITAugmentation.html' },
  { path: '/leadership', file: 'Leadership.html' },
  { path: '/life-at-cybaemtech', file: 'LifeAtCybaemTech.html' },
  { path: '/managed-services', file: 'ManagedServices.html' },
  { path: '/resources', file: 'Resources.html' },
  { path: '/trialdata', file: 'TrialData.html' }
];

// For each route, read the corresponding HTML file and output to dist
routes.forEach(route => {
  const htmlFilePath = path.resolve(route.file);
  if (!fs.existsSync(htmlFilePath)) {
    console.warn(`HTML file not found: ${htmlFilePath}`);
    return;
  }
  const htmlContent = fs.readFileSync(htmlFilePath, 'utf-8');
  console.log(`Generating static HTML for ${route.path} from ${route.file}`);
  const outputDir = `dist${route.path === '/' ? '' : route.path}`;
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  fs.writeFileSync(path.join(outputDir, 'index.html'), htmlContent);
});

console.log('Pre-rendering complete!');