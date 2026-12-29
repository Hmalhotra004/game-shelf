import { FormInput, FormInputPassword } from "@/components/form/form";
import Loader from "@/components/Loader";
import { Button } from "@/components/ui/button";
import ScreenWrapper from "@/components/ui/screen-wrapper";
import { Text } from "@/components/ui/text";
import { authClient } from "@/lib/authClient";
import { THEME } from "@/lib/theme";
import { useThemeStore } from "@/store/useThemeStore";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginSchemaType } from "@repo/schemas/schemas/auth";
import { useCollectionFilterStore } from "@repo/utils/store/useCollectionFilterStore";
import { useCompletionFilterStore } from "@repo/utils/store/useCompletionFilterStore";
import { usePlaythroughFilterStore } from "@repo/utils/store/usePlaythroughFilterStore";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { LibraryIcon } from "lucide-react-native";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View } from "react-native";

import {
  KeyboardAwareScrollView,
  KeyboardController,
} from "react-native-keyboard-controller";

const SwitchAccountLogin = () => {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const router = useRouter();
  const queryClient = useQueryClient();

  const resetCollectionFilters = useCollectionFilterStore((s) => s.reset);
  const resetPlaythroughFilters = usePlaythroughFilterStore((s) => s.reset);
  const resetCompletionFilters = useCompletionFilterStore((s) => s.reset);
  const theme = useThemeStore((s) => s.theme);

  const form = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginSchemaType) {
    setError(null);
    setPending(true);

    await authClient.signIn.email(
      {
        email: values.email,
        password: values.password,
      },
      {
        onSuccess: () => {
          queryClient.clear();

          resetCollectionFilters();
          resetPlaythroughFilters();
          resetCompletionFilters();
          router.dismissTo({ pathname: "/(main)/(tabs)" });
        },
        onError: ({ error: err }) => {
          setError(err.message);
        },
        onResponse: () => {
          setPending(false);
        },
      },
    );
  }

  return (
    <ScreenWrapper>
      <KeyboardAwareScrollView
        bottomOffset={170}
        contentContainerClassName="flex-grow pb-12 pt-12"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 items-center justify-center pb-10 gap-2">
          <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/40">
            <LibraryIcon
              size={32}
              color={THEME[theme].background}
            />
          </View>

          <Text className="text-4xl font-extrabold tracking-tight text-foreground">
            GameShelf
          </Text>

          <Text className="-mt-1 text-center text-base text-muted-foreground">
            Every game you own, play and finish — in one place.
          </Text>
        </View>

        {/* Form — pinned to the bottom */}
        <View className="gap-4 pr-1">
          <FormInput
            name="email"
            control={form.control}
            autoFocus
            placeholder="Email"
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            disabled={pending}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => KeyboardController.setFocusTo("next")}
          />

          <FormInputPassword
            name="password"
            control={form.control}
            placeholder="Password"
            disabled={pending}
            returnKeyType="done"
            onSubmitEditing={() => form.handleSubmit(onSubmit)()}
          />

          {/* <Pressable
            onPress={() => router.push({ pathname: "/(auth)/forgot-password" })}
            disabled={pending}
            hitSlop={8}
            className="self-end"
          >
            <Text className="text-sm font-medium text-primary">
              Forgot password?
            </Text>
          </Pressable> */}

          {error && (
            <View className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3">
              <Text className="text-sm text-destructive">{error}</Text>
            </View>
          )}

          <Button
            size="lg"
            onPress={() => form.handleSubmit(onSubmit)()}
            disabled={pending}
          >
            {pending ? (
              <Loader />
            ) : (
              <Text className="text-base font-bold">Log in</Text>
            )}
          </Button>

          {/* <View className="flex-row items-center justify-center gap-1">
            <Text className="text-sm text-muted-foreground">
              Don&apos;t have an account?
            </Text>
            <Pressable
              onPress={() => router.push({ pathname: "/(auth)/sign-up" })}
              disabled={pending}
              hitSlop={8}
            >
              <Text className="text-sm font-semibold text-primary">
                Sign up
              </Text>
            </Pressable>
          </View> */}

          {/* <Text className="mt-2 text-center text-xs text-muted-foreground">
            Steam · PlayStation · Xbox · Epic
          </Text> */}
        </View>
      </KeyboardAwareScrollView>
    </ScreenWrapper>
  );
};

export default SwitchAccountLogin;
