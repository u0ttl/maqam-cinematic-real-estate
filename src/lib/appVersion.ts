export const APP_VERSION_NAME = '4.3.0';
export const APP_VERSION_CODE = 3;
export const APP_PACKAGE_ID = 'run.cloud.maqama.app';
export const PRODUCTION_ORIGIN = 'https://maqama.cloud.run';
export const RELEASE_MANIFEST_URL = `${PRODUCTION_ORIGIN}/release.json`;

export interface ReleaseVersionItem {
  versionName: string;
  versionCode: number;
  releaseDate: string;
  channel?: string;
  architecture?: string;
  downloadUrl: string;
  fileSizeBytes: number;
  fileSizeLabel: string;
  sha256: string;
}

export interface ReleaseManifest {
  versionName: string;
  versionCode: number;
  releaseDate: string;
  channel?: string;
  isBeta?: boolean;
  architecture?: string;
  packageId: string;
  minAndroidSdk: number;
  targetAndroidSdk: number;
  minAndroidLabel: string;
  minimumSupportedVersion: string;
  downloadUrl: string;
  aabUrl: string;
  releasePageUrl: string;
  fileSizeBytes: number;
  fileSizeLabel: string;
  aabFileSizeBytes: number;
  aabFileSizeLabel: string;
  sha256: string;
  aabSha256: string;
  signingCertSha256: string;
  migrationNote?: {
    ar: string;
    en: string;
  };
  changelog: {
    ar: string[];
    en: string[];
  };
  previousVersions: ReleaseVersionItem[];
}
