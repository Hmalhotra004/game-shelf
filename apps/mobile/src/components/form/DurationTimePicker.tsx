import PillSelector from "@/components/ui/pill-selector";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import type { ClassValue } from "clsx";
import { cssInterop } from "nativewind";
import { TextInput, View } from "react-native";

import {
  ComponentRef,
  Fragment,
  memo,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  BottomSheetTextInput,
  useBottomSheetInternal,
} from "@gorhom/bottom-sheet";

// lets className work on BottomSheetTextInput (plain TextInput already supports it)
cssInterop(BottomSheetTextInput, { className: "style" });

type InputInstance = ComponentRef<typeof TextInput>;

export type DurationMode = "clock" | "decimal";

interface Props {
  value: number; // total seconds
  onChange: (totalSeconds: number) => void;
  disabled?: boolean;
  invalid?: boolean;
  className?: ClassValue;
  /**
   * Force the input flavour. By default it is auto-detected: inside a
   * BottomSheet it uses BottomSheetTextInput (keyboard-aware), anywhere else
   * it uses a regular TextInput.
   */
  inBottomSheet?: boolean;
  /** Initial input mode. "clock" = hr : min : sec, "decimal" = e.g. 2.5 hrs */
  defaultMode?: DurationMode;
}

type Field = "hours" | "minutes" | "seconds";

const pad = (n: number, size: number) => n.toString().padStart(size, "0");

const MAX_HOURS = 999;

const UNITS: { field: Field; label: string; size: number; max: number }[] = [
  { field: "hours", label: "hr", size: 3, max: MAX_HOURS },
  { field: "minutes", label: "min", size: 2, max: 59 },
  { field: "seconds", label: "sec", size: 2, max: 59 },
];

const MODE_LABELS = ["H : M : S", "Hours"] as const;
type ModeLabel = (typeof MODE_LABELS)[number];

const LABEL_TO_MODE: Record<ModeLabel, DurationMode> = {
  "H : M : S": "clock",
  Hours: "decimal",
};
const MODE_TO_LABEL: Record<DurationMode, ModeLabel> = {
  clock: "H : M : S",
  decimal: "Hours",
};

// seconds -> "2.5" (max 4 decimals, trailing zeros trimmed, "" for 0)
const secondsToDecimalText = (seconds: number) => {
  if (seconds <= 0) return "";
  return parseFloat((seconds / 3600).toFixed(4)).toString();
};

// "2.5" -> seconds (NaN-safe, clamped)
const decimalTextToSeconds = (text: string) => {
  const hours = parseFloat(text);
  if (!Number.isFinite(hours) || hours < 0) return 0;
  return Math.round(Math.min(hours, MAX_HOURS) * 3600);
};

// keep digits + a single dot; accept comma as decimal separator
const sanitizeDecimal = (raw: string) => {
  const cleaned = raw.replace(",", ".").replace(/[^0-9.]/g, "");
  const firstDot = cleaned.indexOf(".");
  if (firstDot === -1) return cleaned;
  return (
    cleaned.slice(0, firstDot + 1) +
    cleaned.slice(firstDot + 1).replace(/\./g, "")
  );
};

export const DurationTimePicker = memo(function DurationTimePicker({
  value,
  onChange,
  disabled,
  invalid,
  className,
  inBottomSheet,
  defaultMode = "clock",
}: Props) {
  // returns null (instead of throwing) when rendered outside a bottom sheet
  const sheetContext = useBottomSheetInternal(true);
  const useSheetInput = inBottomSheet ?? !!sheetContext;
  const Input = (
    useSheetInput ? BottomSheetTextInput : TextInput
  ) as typeof TextInput;

  const [mode, setMode] = useState<DurationMode>(defaultMode);

  const inputRefs = useRef<(InputInstance | null)[]>([]);
  const lastIndex = UNITS.length - 1;

  const total = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  const parts: Record<Field, number> = {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };

  // local text so partial input like "2." or "" survives while typing
  const [decimalText, setDecimalText] = useState(() =>
    secondsToDecimalText(total),
  );

  // resync text when value changes from outside (form reset, other mode, ...)
  useEffect(() => {
    if (decimalTextToSeconds(decimalText) !== total) {
      setDecimalText(secondsToDecimalText(total));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  const update = (field: Field, max: number, raw: string) => {
    let num = parseInt(raw.replace(/\D/g, ""), 10);
    if (Number.isNaN(num)) num = 0;
    num = Math.min(num, max);

    const next = { ...parts, [field]: num };
    onChange(next.hours * 3600 + next.minutes * 60 + next.seconds);
  };

  const updateDecimal = (raw: string) => {
    const text = sanitizeDecimal(raw);
    setDecimalText(text);
    onChange(decimalTextToSeconds(text));
  };

  const switchMode = (next: DurationMode) => {
    if (next === mode) return;
    if (next === "decimal") setDecimalText(secondsToDecimalText(total));
    setMode(next);
  };

  return (
    <View className={cn("gap-3", className)}>
      {/* mode switch */}
      <View pointerEvents={disabled ? "none" : "auto"}>
        <PillSelector
          data={MODE_LABELS}
          view={MODE_TO_LABEL[mode]}
          onViewChange={(label) => switchMode(LABEL_TO_MODE[label])}
          size="sm"
          className={cn("self-start", disabled && "opacity-50")}
        />
      </View>

      {mode === "clock" ? (
        <View className="flex-row items-start gap-2">
          {UNITS.map((u, i) => (
            <Fragment key={u.field}>
              {i > 0 && (
                <View className="h-12 justify-center">
                  <Text className="text-lg text-muted-foreground">:</Text>
                </View>
              )}

              <View className="items-center gap-1">
                <Input
                  ref={(el: InputInstance | null) => {
                    inputRefs.current[i] = el;
                  }}
                  value={pad(parts[u.field], u.size)}
                  onChangeText={(t) => update(u.field, u.max, t)}
                  editable={!disabled}
                  keyboardType="number-pad"
                  returnKeyType={i === lastIndex ? "done" : "next"}
                  submitBehavior={i === lastIndex ? "blurAndSubmit" : "submit"}
                  onSubmitEditing={() => {
                    if (i < lastIndex) inputRefs.current[i + 1]?.focus();
                  }}
                  selectTextOnFocus
                  accessibilityLabel={u.label}
                  className={cn(
                    "h-12 rounded-md border bg-card text-center text-lg text-foreground",
                    u.field === "hours" ? "w-20" : "w-16",
                    invalid ? "border-destructive" : "border-border",
                    disabled && "opacity-50",
                  )}
                />
                <Text className="text-xs text-muted-foreground">{u.label}</Text>
              </View>
            </Fragment>
          ))}
        </View>
      ) : (
        <View className="gap-1">
          <View className="flex-row items-center gap-2">
            <Input
              value={decimalText}
              onChangeText={updateDecimal}
              editable={!disabled}
              keyboardType="decimal-pad"
              returnKeyType="done"
              submitBehavior="blurAndSubmit"
              placeholder="2.5"
              selectTextOnFocus
              accessibilityLabel="hours"
              className={cn(
                "h-12 w-28 rounded-md border bg-card text-center text-lg text-foreground",
                invalid ? "border-destructive" : "border-border",
                disabled && "opacity-50",
              )}
            />
            <Text className="text-lg text-muted-foreground">hrs</Text>
          </View>
          <Text className="text-xs text-muted-foreground">
            = {parts.hours}h {parts.minutes}m {parts.seconds}s
          </Text>
        </View>
      )}
    </View>
  );
});

export default DurationTimePicker;
