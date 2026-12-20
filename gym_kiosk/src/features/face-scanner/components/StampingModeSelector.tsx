import { ChevronDown } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  label: string;
  onPress: () => void;
};

export default function StampingModeSelector({
  label,
  onPress,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>STAMPING MODE</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Stamping mode: ${label}`}
        accessibilityHint="Opens stamping mode options"
        onPress={onPress}
        style={({ pressed }) => [
          styles.selector,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.iconText}>S</Text>
        </View>

        <Text numberOfLines={1} style={styles.value}>
          {label}
        </Text>

        <ChevronDown size={16} color="#A1A1AA" strokeWidth={2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 7,
  },
  label: {
    color: "#A1A1AA",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 5,
  },
  selector: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#303036",
    borderRadius: 10,
    backgroundColor: "#18181B",
  },
  pressed: {
    backgroundColor: "#27272A",
  },
  iconContainer: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 7,
    backgroundColor: "#2E1065",
  },
  iconText: {
    color: "#C4B5FD",
    fontSize: 12,
    fontWeight: "800",
  },
  value: {
    flex: 1,
    color: "#F4F4F5",
    fontSize: 12,
    fontWeight: "600",
  },
});