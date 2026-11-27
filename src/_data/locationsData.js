const fs = require('fs');
const path = require('path');

const locationsDir = path.join(__dirname, 'locations');

module.exports = {
  getCities: function(stateSlug) {
    const filePath = path.join(locationsDir, `${stateSlug}.json`);
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
    return [];
  }
};
