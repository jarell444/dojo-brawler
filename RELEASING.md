# Android updates

Use `npm version patch --no-git-tag-version` for fixes or `npm version minor --no-git-tag-version` for new features. Keep minor and patch below 100. Update CHANGELOG.md. The generated Android version code is major × 10000 + minor × 100 + patch.

Push the branch to run Build Android APK. The normal debug artifact uses the old test ID. The unsigned release artifact uses com.jarell.dojobrawler.game. Never publish the debug APK as an update.

Test the exact build with Playwright and Chromium installed, using `node tests/ki.cjs`, `node tests/masters.cjs` and `node tests/afterglow.cjs`. To exercise bundled assets in a clean build checkout, run the setup steps from the workflow through Capacitor sync first.

Sign with the original private PKCS12 keystore (alias dojo) and verify using Android Build Tools apksigner. The optional manual workflow reads DOJO_STORE_BASE64 and DOJO_PASSWORD from repository Actions secrets. Set them only in a trusted repository and run the workflow from a reviewed commit. Keep an independent private backup. Never commit or upload the key as a release asset.

Compare the certificate SHA-256 against the previous release, test installation and save retention, generate APK checksums, and publish a matching version tag and notes. Do not replace an existing published version.
