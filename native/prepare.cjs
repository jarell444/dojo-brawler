// Run once after Capacitor generates a fresh Android project.
const fs = require('node:fs');
const {version} = require('../package.json');
const [major, minor, patch] = version.split('.').map(Number);
if (![major,minor,patch].every(Number.isInteger) || minor >= 100 || patch >= 100) {
  throw new Error('Expected major.minor.patch with minor and patch below 100');
}
const root = 'android/app/';
const src = root + 'src/main/';
fs.copyFileSync('native/MainActivity.java', src + 'java/com/jarell/dojobrawler/MainActivity.java');
fs.copyFileSync('native/dojo.xml', src + 'res/drawable/dojo.xml');
function edit(file, pattern, replacement) {
  const source = fs.readFileSync(file, 'utf8');
  if (!source.match(pattern)) throw new Error('Unexpected template in ' + file);
  fs.writeFileSync(file, source.replace(pattern, replacement));
}
edit(src + 'AndroidManifest.xml', /<application/, '<uses-permission android:name="android.permission.VIBRATE" />\n    <application');
edit(src + 'AndroidManifest.xml', /@mipmap\/ic_launcher(_round)?/g, '@drawable/dojo');
edit(src + 'AndroidManifest.xml', 'android:name=".MainActivity"', '$& android:screenOrientation="sensorLandscape"');
edit(root + 'build.gradle', /versionCode 1\s+versionName "1.0"/, [
  'versionCode ' + (major * 10000 + minor * 100 + patch),
  '        versionName "' + version + '"'
].join('\n'));
edit(root + 'build.gradle', /release \{/, 'release {\n            applicationIdSuffix ".game"');
fs.copyFileSync('node_modules/phaser/dist/phaser.min.js', 'www/phaser.min.js');
fs.copyFileSync('node_modules/phaser/LICENSE.md', 'www/phaser-license.txt');
edit('www/index.html', /https:\/\/cdn.jsdelivr.net\/npm\/phaser@[^"]+/, 'phaser.min.js');
edit('www/index.html', '<title>', '<meta name="version" content="' + version + '"><title>');
