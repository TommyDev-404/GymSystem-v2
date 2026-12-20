import { forwardRef, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import BottomSheet, {
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";
import type { ElementRef } from "react";

import { STAMPING_MODES, type StampType } from "../types/scannerTypes";

type BottomSheetRef = ElementRef<typeof BottomSheet>;

type Props = {
  selected: StampType;
  onSelect: (value: StampType) => void;
  onClose: () => void;
};

const StampingModeSheet = forwardRef<BottomSheetRef, Props>(
  function StampingModeSheet({ selected, onSelect, onClose }, ref) {
    const snapPoints = useMemo(() => ["48%"], []);

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        enableDynamicSizing={false}
        backdropComponent={(props) => (
          <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            opacity={0.65}
            pressBehavior="close"
          />
        )}
        backgroundStyle={styles.background}
        handleIndicatorStyle={styles.handle}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Stamping mode</Text>

          <Text style={styles.subtitle}>
            Choose the attendance stamp to record.
          </Text>

          <View style={styles.options}>
            {STAMPING_MODES.map((item) => {
              const isSelected = selected === item.value;

              return (
                <Pressable
                  key={item.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    onSelect(item.value);
                    onClose();
                  }}
                  style={[
                    styles.option,
                    isSelected && styles.optionSelected,
                  ]}
                >
                  <View
                    style={[
                      styles.radio,
                      isSelected && styles.radioSelected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioDot} />}
                  </View>

                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>

                  {isSelected && (
                    <Text style={styles.check}>✓</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </BottomSheet>
    );
  },
);

StampingModeSheet.displayName = "StampingModeSheet";

export default StampingModeSheet;

const styles = StyleSheet.create({
  background: {
    backgroundColor: "#18181B",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  handle: {
    width: 36,
    backgroundColor: "#52525B",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
  },
  title: {
    color: "#FAFAFA",
    fontSize: 18,
    fontWeight: "700",
  },
  subtitle: {
    color: "#A1A1AA",
    fontSize: 12,
    marginTop: 5,
    marginBottom: 18,
  },
  options: {
    gap: 5,
  },
  option: {
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 10,
  },
  optionSelected: {
    backgroundColor: "#2E1065",
    borderColor: "#6D28D9",
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: "#71717A",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: "#C4B5FD",
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#C4B5FD",
  },
  optionText: {
    flex: 1,
    color: "#D4D4D8",
    fontSize: 13,
    fontWeight: "500",
  },
  optionTextSelected: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  check: {
    color: "#C4B5FD",
    fontSize: 16,
    fontWeight: "700",
  },
});