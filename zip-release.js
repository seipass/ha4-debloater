const fs = require('fs');
const path = require('path');
const archiver = require('archiver');
const { version } = require('./package.json');

const releaseName = `Ha4-Debloater-v${version}-win64.zip`;
const outputDir = path.join(__dirname, 'dist');
const sourceDir = path.join(outputDir, 'Ha4 Debloater-win32-x64');
const zipPath = path.join(outputDir, releaseName);

async function zipRelease() {
    console.log(`Preparing to zip release: ${releaseName}`);
    
    if (!fs.existsSync(sourceDir)) {
        console.error(`ERROR: Source directory not found: ${sourceDir}`);
        console.error('Did you run "npm run build" first?');
        process.exit(1);
    }
    
    // Create output stream
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', {
        zlib: { level: 9 } // Maximum compression
    });

    // Listen for all archive data to be written
    output.on('close', function() {
        const sizeMb = (archive.pointer() / 1024 / 1024).toFixed(2);
        console.log(`\n✅ Release packaged successfully!`);
        console.log(`📦 File: dist/${releaseName}`);
        console.log(`💾 Size: ${sizeMb} MB`);
        console.log(`\nYou can now upload this .zip file to GitHub Releases or share it directly.`);
    });

    // Good practice to catch warnings
    archive.on('warning', function(err) {
        if (err.code === 'ENOENT') {
            console.warn('Warning:', err);
        } else {
            throw err;
        }
    });

    // Good practice to catch err
    archive.on('error', function(err) {
        throw err;
    });

    // Pipe archive data to the file
    archive.pipe(output);

    // Append the entire build folder into the zip file under the name "Ha4 Debloater"
    console.log('Compressing files. This may take a moment...');
    archive.directory(sourceDir, 'Ha4 Debloater');

    // Finalize the archive
    await archive.finalize();
}

zipRelease();
