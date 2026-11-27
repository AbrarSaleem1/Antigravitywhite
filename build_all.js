const { Eleventy } = require('@11ty/eleventy');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const states = require('./src/_data/states.js');
const generateSitemap = require('./generate_sitemap.js');

async function buildSingleState(stateSlug) {
  process.env.ELEVENTY_STATE = stateSlug;
  const start = Date.now();
  const elev = new Eleventy();
  await elev.write();
  const elapsed = Date.now() - start;
  return elapsed;
}

async function main() {
  const arg = process.argv[2];

  // If a single state was requested directly
  if (arg && arg.toLowerCase() !== 'all') {
    const matched = states.find(s => s.slug === arg.toLowerCase() || s.abbr.toLowerCase() === arg.toLowerCase());
    if (!matched) {
      console.error(`Unknown state: "${arg}".`);
      process.exit(1);
    }
    const elapsed = await buildSingleState(matched.slug);
    console.log(`State ${matched.name} (${matched.abbr}) finished in ${elapsed}ms.`);
    return;
  }

  // Master Orchestration Mode for All States
  console.log('=======================================================');
  console.log('Starting Nationwide Eleventy Build: Local Electrical Repair Pros');
  console.log(`Compiling all ${states.length} US States & Territories (30,000+ Cities)`);
  console.log('=======================================================\n');

  const globalStart = Date.now();
  let completed = 0;

  for (let i = 0; i < states.length; i++) {
    const st = states[i];
    const stateStart = Date.now();

    try {
      // Run each state in a clean subprocess to ensure 100% heap isolation
      execFileSync(process.execPath, [__filename, st.slug], {
        cwd: __dirname,
        env: { ...process.env, ELEVENTY_STATE: st.slug },
        stdio: 'ignore'
      });
      const elapsed = ((Date.now() - stateStart) / 1000).toFixed(1);
      completed++;
      console.log(`[${i + 1}/${states.length}] ✓ ${st.name} (${st.abbr}) compiled in ${elapsed}s`);
    } catch (err) {
      console.error(`[${i + 1}/${states.length}] ✗ Error compiling ${st.name}:`, err.message);
    }
  }

  console.log('\nGenerating master XML sitemap...');
  generateSitemap();

  const totalTime = ((Date.now() - globalStart) / 1000).toFixed(1);
  console.log('\n=======================================================');
  console.log(`Nationwide build completed in ${totalTime}s!`);
  console.log(`Successfully compiled ${completed}/${states.length} states.`);
  console.log('=======================================================');
}

main().catch(err => {
  console.error('Fatal error in build process:', err);
  process.exit(1);
});
