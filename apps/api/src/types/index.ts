export type MobilePlatformType = "ANDROID" | "IOS";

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
