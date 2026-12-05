import ScreenWrapper from "@/components/ui/screen-wrapper";
import { useSplashStore } from "@/store/useSplashStore";
import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";

export default function SplashOverlay() {
  const visible = useSplashStore((s) => s.visible);
  const hide = useSplashStore((s) => s.hide);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(hide, 5000);
    return () => clearTimeout(t);
  }, [visible, hide]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill}>
      <ScreenWrapper paddingTop={0}>
        <View className="flex-1 items-center justify-center">
          <Image
            source={require("../../assets/images/splash-icon-dark.png")}
            style={{ width: 200, height: 200 }}
          />
        </View>
      </ScreenWrapper>
    </View>
  );
}
