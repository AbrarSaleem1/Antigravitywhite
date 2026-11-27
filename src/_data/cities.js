const fs = require('fs');
const path = require('path');

const states = require('./states.js');
const locationsDir = path.join(__dirname, 'locations');

module.exports = function() {
  const targetState = process.env.ELEVENTY_STATE; // e.g. 'alabama' or undefined for all/batch
  const limitPerState = process.env.ELEVENTY_CITY_LIMIT ? parseInt(process.env.ELEVENTY_CITY_LIMIT, 10) : null;

  const allCities = [];

  for (const state of states) {
    if (targetState && targetState.toLowerCase() !== state.slug && targetState.toLowerCase() !== state.abbr.toLowerCase()) {
      continue;
    }

    const filePath = path.join(locationsDir, `${state.slug}.json`);
    if (!fs.existsSync(filePath)) continue;

    let rawCities = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (limitPerState && limitPerState > 0) {
      rawCities = rawCities.slice(0, limitPerState);
    }

    for (let i = 0; i < rawCities.length; i++) {
      const c = rawCities[i];
      // Select 12 nearby cities
      const nearby = [];
      for (let offset = 1; offset <= 12 && nearby.length < 12; offset++) {
        const nextIdx = (i + offset) % rawCities.length;
        if (nextIdx !== i) {
          nearby.push({
            name: rawCities[nextIdx].name,
            slug: rawCities[nextIdx].slug
          });
        }
      }

      // Generate realistic zip codes
      const baseZip = parseInt(c.zip, 10);
      const zips = [];
      if (!isNaN(baseZip) && baseZip > 500) {
        zips.push(String(baseZip).padStart(5, '0'));
        for (let z = 1; z <= 6; z++) {
          zips.push(String(baseZip + z).padStart(5, '0'));
        }
      } else {
        zips.push(c.zip || 'Local Area');
      }

      allCities.push({
        slug: c.slug,
        name: c.name,
        zip: c.zip || 'Local',
        county: c.county || `${c.name} Area`,
        stateSlug: state.slug,
        stateName: state.name,
        stateAbbr: state.abbr,
        nearby: nearby,
        popularZips: zips
      });
    }
  }

  return allCities;
};
