const sharp = require('sharp');
const pngToIco = require('png-to-ico').default || require('png-to-ico');
const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, 'aaa.svg');
const buildDir = path.join(__dirname, 'build');
const pngPath = path.join(buildDir, 'icon.png');
const icoPath = path.join(buildDir, 'icon.ico');

async function createIcons() {
    try {
        if (!fs.existsSync(buildDir)) {
            fs.mkdirSync(buildDir);
        }

        console.log('Converting SVG to PNG (256x256)...');
        // Render the SVG to a 256x256 PNG
        await sharp(svgPath)
            .resize({ width: 256, height: 256, fit: 'contain', background: { r: 0, g: 0, b:0, alpha: 0 } })
            .png()
            .toFile(pngPath);

        console.log('Converting PNG to ICO...');
        // Convert the generated PNG to a multi-size ICO
        const icoBuffer = await pngToIco(pngPath);
        fs.writeFileSync(icoPath, icoBuffer);

        console.log('Icons generated successfully in the build/ directory!');
    } catch (err) {
        console.error('Error generating icons:', err);
    }
}

createIcons();
