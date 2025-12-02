const fs = require('fs');
const path = require('path');

const srcPages = path.join(__dirname, '..', 'src', 'pages');
const srcPagesBackup = path.join(__dirname, '..', 'src', 'pages.backup');

if (fs.existsSync(srcPagesBackup) && !fs.existsSync(srcPages)) {
  fs.renameSync(srcPagesBackup, srcPages);
  console.log('✓ Restored src/pages.backup to src/pages');
}

