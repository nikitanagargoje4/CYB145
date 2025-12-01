import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Script to merge duplicate HTML files
 * Keeps the most comprehensive version (PascalCase with full SEO/schema)
 * Removes duplicates (kebab-case and "copy" versions)
 */

// Define file groups - each group has files that should be merged
const FILE_GROUPS = [
    {
        name: 'AIDataAnalytics',
        keep: 'AIDataAnalytics.html',
        remove: ['AIDataAnalytics copy.html', 'ai-data-analytics.html']
    },
    {
        name: 'CloudSolutions',
        keep: 'CloudSolutions.html',
        remove: ['CloudSolutions copy.html', 'cloud-solutions.html']
    },
    {
        name: 'ComputerAMCServices',
        keep: 'ComputerAMCServices.html',
        remove: ['ComputerAMCServices copy.html', 'computer-amc-services.html']
    },
    {
        name: 'CybersecurityServices',
        keep: 'CybersecurityServices.html',
        remove: ['CybersecurityServices copy.html', 'cybersecurity-services.html']
    },
    {
        name: 'DigitalMarketing',
        keep: 'DigitalMarketing.html',
        remove: ['DigitalMarketing copy.html', 'digital-marketing.html']
    },
    {
        name: 'EnterpriseSolutions',
        keep: 'EnterpriseSolutions.html',
        remove: ['EnterpriseSolutions copy.html', 'enterprise-solutions.html']
    },
    {
        name: 'ITAugmentation',
        keep: 'ITAugmentation.html',
        remove: ['ITAugmentation copy.html', 'it-augmentation.html']
    },
    {
        name: 'LifeAtCybaemTech',
        keep: 'LifeAtCybaemTech.html',
        remove: ['LifeAtCybaemTech copy.html', 'life-at-cybaemtech.html']
    },
    {
        name: 'ManagedServices',
        keep: 'ManagedServices.html',
        remove: ['ManagedServices copy.html', 'managed-services.html']
    }
];

console.log('🔍 Analyzing duplicate HTML files...\n');

let totalRemoved = 0;
let totalKept = 0;
let errors = 0;

FILE_GROUPS.forEach(group => {
    console.log(`\n📁 Processing: ${group.name}`);

    const keepPath = path.join(__dirname, group.keep);

    // Check if the file to keep exists
    if (!fs.existsSync(keepPath)) {
        console.log(`   ❌ ERROR: ${group.keep} not found!`);
        errors++;
        return;
    }

    const keepStats = fs.statSync(keepPath);
    console.log(`   ✅ Keeping: ${group.keep} (${keepStats.size} bytes)`);
    totalKept++;

    // Remove duplicate files
    group.remove.forEach(filename => {
        const filePath = path.join(__dirname, filename);

        if (fs.existsSync(filePath)) {
            const stats = fs.statSync(filePath);
            try {
                fs.unlinkSync(filePath);
                console.log(`   🗑️  Removed: ${filename} (${stats.size} bytes)`);
                totalRemoved++;
            } catch (error) {
                console.log(`   ❌ Error removing ${filename}: ${error.message}`);
                errors++;
            }
        } else {
            console.log(`   ⚠️  Skip: ${filename} (not found)`);
        }
    });
});

// Also remove "index copy.html" if it exists
const indexCopyPath = path.join(__dirname, 'index copy.html');
if (fs.existsSync(indexCopyPath)) {
    try {
        fs.unlinkSync(indexCopyPath);
        console.log(`\n🗑️  Removed: index copy.html`);
        totalRemoved++;
    } catch (error) {
        console.log(`\n❌ Error removing index copy.html: ${error.message}`);
        errors++;
    }
}

console.log(`\n${'='.repeat(50)}`);
console.log(`📊 Summary:`);
console.log(`   ✅ Files kept: ${totalKept}`);
console.log(`   🗑️  Files removed: ${totalRemoved}`);
console.log(`   ❌ Errors: ${errors}`);
console.log(`${'='.repeat(50)}\n`);

if (totalRemoved > 0) {
    console.log('✨ Cleanup complete! Your project now has only the comprehensive versions.\n');
    console.log('📝 Note: Update post-build.js to use only the kept filenames.\n');
} else {
    console.log('⚠️  No files were removed. Check if duplicates still exist.\n');
}
