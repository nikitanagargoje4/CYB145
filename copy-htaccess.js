import { copyFileSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('\n📄 Copying .htaccess to dist...\n');

const htaccessSrc = path.join(__dirname, '.htaccess');
const htaccessDest = path.join(__dirname, 'dist', '.htaccess');

if (existsSync(htaccessSrc)) {
    try {
        copyFileSync(htaccessSrc, htaccessDest);
        console.log('✅ Copied .htaccess to dist/\n');
    } catch (error) {
        console.error('❌ Failed to copy .htaccess:', error.message);
        process.exit(1);
    }
} else {
    console.warn('⚠️  .htaccess not found in project root\n');
    process.exit(1);
}
