const fs = require('fs');
const path = require('path');

const srcPages = path.join(__dirname, '..', 'src', 'pages');
const srcPagesBackup = path.join(__dirname, '..', 'src', 'pages.backup');

if (fs.existsSync(srcPages) && !fs.existsSync(srcPagesBackup)) {
  fs.renameSync(srcPages, srcPagesBackup);
  console.log('✓ Renamed src/pages to src/pages.backup to prevent build conflicts');
}

