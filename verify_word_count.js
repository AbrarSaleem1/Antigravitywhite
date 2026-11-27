const fs = require('fs');
const path = require('path');

function getWordCount(filePath) {
  if (!fs.existsSync(filePath)) return { total: 0, distinct: 0, textSample: '' };
  const html = fs.readFileSync(filePath, 'utf8');
  // Strip head, scripts, styles, svg
  const noHead = html.replace(/<head\b[^<]*(?:(?!<\/head>)<[^<]*)*<\/head>/gi, ' ');
  const clean = noHead.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
                      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
                      .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, ' ')
                      .replace(/<[^>]+>/g, ' ')
                      .replace(/&[a-z0-9#]+;/gi, ' ');
  const words = clean.trim().toLowerCase().split(/[^a-z0-9']+/).filter(w => w.length > 1);
  const distinctWords = new Set(words);
  return {
    total: words.length,
    distinct: distinctWords.size
  };
}

const sampleFiles = [
  { label: 'Home Page', path: '_site/index.html' },
  { label: 'About Page', path: '_site/about/index.html' },
  { label: 'Contact Page', path: '_site/contact/index.html' },
  { label: 'Privacy Policy', path: '_site/privacy-policy/index.html' },
  { label: 'Terms of Service', path: '_site/terms/index.html' },
  { label: 'Services Hub', path: '_site/services/index.html' },
  { label: 'Panel Upgrades Service', path: '_site/services/electrical-panel-upgrade/index.html' },
  { label: 'Lighting Service', path: '_site/services/lighting-installation/index.html' },
  { label: 'Rewiring Service', path: '_site/services/wiring-rewiring/index.html' },
  { label: 'Outlets Service', path: '_site/services/outlet-switch-repair/index.html' },
  { label: 'Emergency Service', path: '_site/services/emergency-electrical/index.html' },
  { label: 'Delaware State Hub', path: '_site/delaware/index.html' },
  { label: 'Wilmington, DE City Page', path: '_site/delaware/wilmington/index.html' },
  { label: 'Dover, DE City Page', path: '_site/delaware/dover/index.html' }
];

console.log('===============================================================');
console.log('WORD COUNT AUDIT ACROSS ALL PAGE TYPES');
console.log('===============================================================');

let allPassed = true;

for (const s of sampleFiles) {
  const fullPath = path.join(__dirname, s.path);
  const res = getWordCount(fullPath);
  const passed = res.total >= 600;
  if (!passed) allPassed = false;
  console.log(`${s.label.padEnd(28)} | Total Words: ${String(res.total).padStart(5)} | Distinct Words: ${String(res.distinct).padStart(4)} | Status: ${passed ? '✓ PASSED (>=600)' : '✗ FAILED'}`);
}

console.log('===============================================================');
if (allPassed) {
  console.log('✓ ALL PAGE TYPES MEET OR EXCEED 600 WORDS!');
} else {
  console.log('✗ Some pages have less than 600 words.');
}
console.log('===============================================================');
