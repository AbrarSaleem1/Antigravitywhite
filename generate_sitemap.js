const fs = require('fs');
const path = require('path');
const site = require('./src/_data/site.js');
const states = require('./src/_data/states.js');
const locationsDir = path.join(__dirname, 'src/_data/locations');

function generateSitemap() {
  const domain = site.domain.replace(/\/+$/, '');
  const outPath = path.join(__dirname, '_site', 'sitemap.xml');
  
  if (!fs.existsSync(path.join(__dirname, '_site'))) {
    fs.mkdirSync(path.join(__dirname, '_site'), { recursive: true });
  }

  const writeStream = fs.createWriteStream(outPath, { encoding: 'utf8' });

  writeStream.write('<?xml version="1.0" encoding="UTF-8"?>\n');
  writeStream.write('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n');

  // Core pages
  const corePages = [
    { url: '/', priority: '1.0' },
    { url: '/services/', priority: '0.9' },
    { url: '/about/', priority: '0.8' },
    { url: '/contact/', priority: '0.8' },
    { url: '/privacy-policy/', priority: '0.3' },
    { url: '/terms/', priority: '0.3' }
  ];

  for (const page of corePages) {
    writeStream.write(`  <url><loc>${domain}${page.url}</loc><priority>${page.priority}</priority></url>\n`);
  }

  // Services
  for (const service of site.services) {
    writeStream.write(`  <url><loc>${domain}/services/${service.slug}/</loc><priority>0.8</priority></url>\n`);
  }

  let totalUrls = corePages.length + site.services.length;

  // States
  for (const state of states) {
    writeStream.write(`  <url><loc>${domain}/${state.slug}/</loc><priority>0.8</priority></url>\n`);
    totalUrls++;
  }

  // Cities
  for (const state of states) {
    const locFile = path.join(locationsDir, `${state.slug}.json`);
    if (!fs.existsSync(locFile)) continue;
    const cities = JSON.parse(fs.readFileSync(locFile, 'utf8'));
    for (const city of cities) {
      writeStream.write(`  <url><loc>${domain}/${state.slug}/${city.slug}/</loc><priority>0.6</priority></url>\n`);
      totalUrls++;
    }
  }

  writeStream.write('</urlset>\n');
  writeStream.end();

  console.log(`Generated sitemap.xml with ${totalUrls.toLocaleString()} URLs at: ${outPath}`);
}

if (require.main === module) {
  generateSitemap();
}

module.exports = generateSitemap;
