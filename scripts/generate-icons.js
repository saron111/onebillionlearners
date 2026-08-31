const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const sizes = [192, 512];
const outputDir = path.join(__dirname, '../apps/web/public/icons');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function generateIcon(size) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" rx="20" fill="#2563eb" />
      <text x="50%" y="50%" font-size="${size/3}" fill="white" text-anchor="middle" dy=".35em" font-family="Arial">1B</text>
    </svg>
  `;
  await sharp(Buffer.from(svg))
    .png()
    .toFile(path.join(outputDir, `icon-${size}.png`));
}

Promise.all(sizes.map(generateIcon))
  .then(() => console.log('Icons generated successfully'))
  .catch(err => console.error('Error generating icons:', err));
