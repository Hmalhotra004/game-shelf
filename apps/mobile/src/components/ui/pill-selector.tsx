import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { LayoutChangeEvent, View } from "react-native";

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

interface Props<T extends string> {
  data: readonly T[];
  view?: T;
  onViewChange?: (v: T) => void;
  size?: "md" | "sm";
  full?: boolean;
  className?: string;
  secondary?: boolean;
}

type Box = { x: number; w: number };

const PillSelector = <T extends string>({
  data,
  view,
  onViewChange,
  size = "md",
  full = false,
  className,
  secondary,
}: Props<T>) => {
  const [internal, setInternal] = useState<T | undefined>(data[0]);
  const active = view ?? internal;

  // Each segment is measured, so the indicator is correct in both modes
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const x = useSharedValue(0);
  const w = useSharedValue(0);

  useEffect(() => {
    const b = active ? boxes[active] : undefined;
    if (!b) return;
    if (w.value === 0) {
      // first measurement: snap, don't animate from 0
      x.value = b.x;
      w.value = b.w;
    } else {
      x.value = withTiming(b.x, { duration: 180 });
      w.value = withTiming(b.w, { duration: 180 });
    }
  }, [active, boxes, x, w]);

  const indicatorStyle = useAnimatedStyle(() => ({
    width: w.value,
    transform: [{ translateX: x.value }],
  }));

  const onItemLayout = (item: T) => (e: LayoutChangeEvent) => {
    const { x: lx, width } = e.nativeEvent.layout;
    setBoxes((prev) =>
      prev[item]?.x === lx && prev[item]?.w === width
        ? prev
        : { ...prev, [item]: { x: lx, w: width } },
    );
  };

  const handlePress = (v: T) => {
    setInternal(v);
    onViewChange?.(v);
  };

  const sm = size === "sm";

  return (
    <View
      className={cn(
        "rounded-md border border-border bg-card",
        full ? "w-full" : "self-end",
        className,
      )}
    >
      <View className="flex-row p-1">
        <Animated.View
          pointerEvents="none"
          style={indicatorStyle}
          className={cn(
            "absolute left-0 top-1 bottom-1  rounded-sm",
            secondary ? "bg-muted-foreground" : "bg-primary",
          )}
        />

        {data.map((item) => {
          const selected = item === active;
          return (
            <Button
              key={item}
              size="sm"
              variant={selected ? "default" : "ghost"}
              onLayout={onItemLayout(item)}
              onPress={() => handlePress(item)}
              className={cn(
                "h-auto items-center justify-center bg-transparent active:bg-transparent",
                full && "flex-1",
                sm ? "px-2 py-0.5" : "px-2 py-1.5",
              )}
            >
              <Text
                className={cn(
                  sm ? "text-xs" : "text-sm",
                  selected ? "font-inter-semibold" : "font-inter-medium",
                  selected && !secondary
                    ? "text-primary-foreground"
                    : "text-primary",
                )}
              >
                {item}
              </Text>
            </Button>
          );
        })}
      </View>
    </View>
  );
};

export default PillSelector;
