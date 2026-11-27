const { Eleventy } = require('@11ty/eleventy');

async function testBatch() {
  const testStates = ['delaware', 'district-of-columbia', 'rhode-island'];

  for (const st of testStates) {
    console.log(`Building state: ${st}...`);
    process.env.ELEVENTY_STATE = st;
    const start = Date.now();
    const elev = new Eleventy();
    await elev.write();
    console.log(`Completed ${st} in ${Date.now() - start}ms`);
  }
}

testBatch().catch(console.error);
