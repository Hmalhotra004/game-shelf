export type OtaPlatform = "android" | "ios";

export type ExpoMobileConfigType = {
  name: string;
  slug: string;
  version: string;
  orientation: string;
  icon: string;
  scheme: string;
  userInterfaceStyle: string;
  ios: {
    buildNumber: string;
    icon: string;
    backgroundColor: string;
    bundleIdentifier: string;
    infoPlist: unknown;
  };
  android: {
    versionCode: number;
    package: string;
    predictiveBackGestureEnabled: boolean;
    permissions: string[];
    adaptiveIcon: {
      foregroundImage: string;
      backgroundColor: string;
    };
  };
  extra: {
    eas: { projectId: string };
    router: { asyncRoutes: { web: boolean } };
  };
  sdkVersion: string;
  platforms: string[];
};

export interface ExpoAsset {
  path: string;
  ext: string;
}

export interface ExpoPlatformMetadata {
  bundle: string;
  assets: ExpoAsset[];
}

export interface ExpoExportMetadata {
  version: number;
  bundler: "metro";
  fileMetadata: Partial<Record<OtaPlatform, ExpoPlatformMetadata>>;
}
