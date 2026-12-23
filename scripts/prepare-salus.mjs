import sharp from 'sharp';
// Resize and encode the untouched source photograph; isolation happens in CSS.
await sharp('reference/salus-original.jpg').resize({width:1200}).webp({quality:88}).toFile('public/cinematic/salus-statue.webp');
await sharp('reference/salus-original.jpg').resize({width:650}).webp({quality:84}).toFile('public/cinematic/salus-statue-mobile.webp');
