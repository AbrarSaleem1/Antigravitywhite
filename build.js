const { Eleventy } = require('@11ty/eleventy');

async function run() {
  const state = process.argv[2] || process.env.ELEVENTY_STATE;
  const limit = process.argv[3] || process.env.ELEVENTY_CITY_LIMIT;

  if (state) process.env.ELEVENTY_STATE = state;
  if (limit) process.env.ELEVENTY_CITY_LIMIT = limit;

  console.log(`Starting Eleventy build... (Target State: ${process.env.ELEVENTY_STATE || 'ALL'}, City Limit: ${process.env.ELEVENTY_CITY_LIMIT || 'NONE'})`);
  const start = Date.now();
  
  const elev = new Eleventy();
  await elev.write();
  
  console.log(`Build completed successfully in ${Date.now() - start}ms!`);
}

run().catch(err => {
  console.error('Build failed with error:', err);
  process.exit(1);
});
