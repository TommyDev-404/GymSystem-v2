import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ScanFace } from "lucide-react-native";
import { theme } from "@/features/utils/theme";

type ScanButtonProps = {
  focused: boolean;
};

export default function ScanButton({
  focused,
}: ScanButtonProps) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() =>
          router.push("/(app)/scan")
        }
        accessibilityRole="button"
        accessibilityLabel="Open face scanner"
        style={({ pressed }) => [
          styles.button,
          focused && styles.buttonActive,
          pressed && styles.pressed,
        ]}
      >
        <ScanFace
          size={24}
          color="#FFFFFF"
          strokeWidth={2}
        />
      </Pressable>

      <Text
        style={[
          styles.label,
          focused && styles.activeLabel,
        ]}
      >
        Scan
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginTop: -23,
  },
  button: {
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    backgroundColor: theme.primary,
    shadowColor: theme.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 3,
  },
  buttonActive: {
    backgroundColor: theme.primaryDark,
    transform: [{ scale: 1.03 }],
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.96 }],
  },
  label: {
    marginTop: 3,
    fontSize: 9,
    fontWeight: "600",
    color: theme.textMuted,
  },
  activeLabel: {
    color: theme.primary,
    fontWeight: "700",
  },
});
