import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Script to move Google Analytics code from body to head section
 * in all HTML files
 */

// Get all HTML files in the current directory
const htmlFiles = fs.readdirSync(__dirname)
    .filter(file => file.endsWith('.html') && !file.includes('copy'));

console.log(`Found ${htmlFiles.length} HTML files to process\n`);

let processedCount = 0;
let skippedCount = 0;

htmlFiles.forEach(filename => {
    const filePath = path.join(__dirname, filename);
    let content = fs.readFileSync(filePath, 'utf-8');

    // Check if file has Google Analytics in body
    if (!content.includes('<!-- Google Analytics -->')) {
        console.log(`⚠️  Skipped: ${filename} (no Google Analytics found)`);
        skippedCount++;
        return;
    }

    // Extract the Google Analytics block from body
    const gaRegex = /\s*<!-- Google Analytics -->\s*<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-NHQ9K2Z6NB"><\/script>\s*<script>\s*window\.dataLayer = window\.dataLayer \|\| \[\];\s*function gtag\(\)\{dataLayer\.push\(arguments\);\}\s*gtag\('js', new Date\(\)\);\s*gtag\('config', 'G-NHQ9K2Z6NB', \{\s*'send_page_view': true,\s*'enhanced_measurement': true\s*\}\);\s*gtag\('config', 'G-H9RF346Q2X', \{\s*'send_page_view': true,\s*'enhanced_measurement': true\s*\}\);\s*<\/script>\s*/;

    const gaMatch = content.match(gaRegex);

    if (!gaMatch) {
        console.log(`⚠️  Skipped: ${filename} (Google Analytics format not recognized)`);
        skippedCount++;
        return;
    }

    // Remove from body
    content = content.replace(gaRegex, '\n');

    // Google Analytics code to insert in head
    const gaCode = `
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
    
  </head>`;

    // Insert before closing </head> tag
    content = content.replace('</head>', gaCode);

    // Also remove React Refresh and Vite client scripts if present
    content = content.replace(
        /\s*<script type="module">import \{ injectIntoGlobalHook \} from "\/\@react-refresh";\s*injectIntoGlobalHook\(window\);\s*window\.\$RefreshReg\$ = \(\) => \{\};\s*window\.\$RefreshSig\$ = \(\) => \(type\) => type;<\/script>\s*/g,
        ''
    );
    content = content.replace(
        /\s*<script type="module" src="\/\@vite\/client"><\/script>\s*/g,
        ''
    );

    // Write back to file
    fs.writeFileSync(filePath, content, 'utf-8');

    console.log(`✅ Processed: ${filename}`);
    processedCount++;
});

console.log(`\n📊 Summary:`);
console.log(`   ✅ Processed: ${processedCount} files`);
console.log(`   ⚠️  Skipped: ${skippedCount} files`);
console.log(`\n✨ Done! Google Analytics moved to head section.\n`);
