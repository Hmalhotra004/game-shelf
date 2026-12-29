import { ExpoConfig } from "expo/config";
import pkg from "./package.json";

const IS_DEV = process.env.APP_VARIANT === "development";

const OUTFIT_WEIGHTS = [
  [100, "Thin"],
  [200, "ExtraLight"],
  [300, "Light"],
  [400, "Regular"],
  [500, "Medium"],
  [600, "SemiBold"],
  [700, "Bold"],
  [800, "ExtraBold"],
  [900, "Black"],
] as const;

const OUTFIT_FONTS = OUTFIT_WEIGHTS.flatMap(([weight, name]) => [
  { path: `./assets/fonts/Outfit-${name}.ttf`, weight },
  // {
  //   path: `./assets/fonts/Outfit-${name === "Regular" ? "" : name}Italic.ttf`,
  //   weight,
  //   style: "italic" as const,
  // },
]);

const config: ExpoConfig = {
  name: IS_DEV ? "Game Shelf (Dev)" : "Game Shelf",
  slug: "game-shelf",
  version: pkg.version,
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: IS_DEV ? "game-shelf-dev" : "game-shelf",
  userInterfaceStyle: "automatic",
  runtimeVersion: { policy: "appVersion" },

  updates: {
    url: "https://game-shelf-prod.onrender.com/api/mobile/updates/manifest",
    enabled: true,
    checkAutomatically: "ON_LOAD",
    fallbackToCacheTimeout: 0,
  },

  ios: {
    buildNumber: "7",
    icon: "./assets/expo.icon",
    backgroundColor: "#ffffff",
    bundleIdentifier: IS_DEV
      ? "com.gameshelf.gameshelf.dev"
      : "com.gameshelf.gameshelf",
    infoPlist: {
      UIBackgroundModes: [],
    },
  },

  android: {
    versionCode: 7,
    package: IS_DEV ? "com.gameshelf.gameshelf.dev" : "com.gameshelf.gameshelf",
    predictiveBackGestureEnabled: false,
    permissions: ["REQUEST_INSTALL_PACKAGES"],
    adaptiveIcon: {
      foregroundImage: "./assets/images/adaptive-icon.png",
      backgroundColor: "#080808",
    },
  },

  web: {
    output: "static",
    favicon: "./assets/images/favicon.png",
    bundler: "metro",
  },

  plugins: [
    "expo-router",
    [
      "expo-splash-screen",
      {
        backgroundColor: "#FFFFFF",
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        dark: {
          image: "./assets/images/splash-icon-dark.png",
          backgroundColor: "#0A0A0A",
        },
      },
    ],
    [
      "expo-font",
      {
        ios: { fonts: OUTFIT_FONTS.map((f) => f.path) },
        android: {
          fonts: [{ fontFamily: "Outfit", fontDefinitions: OUTFIT_FONTS }],
        },
      },
    ],
    "@react-native-community/datetimepicker",
    "expo-build-properties",
    "expo-image",
    "expo-secure-store",
    "expo-status-bar",
    "expo-web-browser",
  ],

  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },

  extra: {
    eas: {
      projectId: "69795815-8ab8-4f0f-932d-640e92d250df",
    },
  },
};

export default config;
