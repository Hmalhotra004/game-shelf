import { expoClient } from "@better-auth/expo/client";
import { emailOTPClient, multiSessionClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";
import { BASE_URL, scheme } from "./utils";

export const authClient = createAuthClient({
  baseURL: `${BASE_URL}/api/auth`,
  plugins: [
    multiSessionClient(),
    emailOTPClient(),
    expoClient({
      scheme,
      storagePrefix: scheme,
      storage: SecureStore,
    }),
  ],
});
