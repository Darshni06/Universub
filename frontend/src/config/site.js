/**
 * UNIVERSUB — GITHUB RELEASE & SITE CONFIGURATION
 * Pre-linked to your GitHub Release URL. Paste your .sha256 hash below once generated.
 */

export const SITE_CONFIG = {
  appName: "UNIVERSUB",
  version: "v1.0.0",
  repoUrl: "https://github.com/Darshni06/Universub",
  releasesUrl: "https://github.com/Darshni06/Universub/releases/tag/v1.0.0",
  downloadUrl:
    "https://github.com/Darshni06/Universub/releases/download/v1.0.0/UniverSub-Windows.zip",
  zipFilename: "UniverSub-Windows.zip",
  sha256: "61E3AAE2F82C3B3862828506489C5B6386771C9AD5F730F58D6B1E340A2E1788",
  powershellCommand:
    "Get-FileHash .\\UniverSub-Windows.zip -Algorithm SHA256",
};
