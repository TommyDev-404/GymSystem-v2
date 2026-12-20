
import { StyleSheet, Text, View } from "react-native";
import type { ScannerEventHeaderProps, StampingSessionType } from "../types/scannerTypes";

type ScannerFooterProps = ScannerEventHeaderProps & {
  type?: StampingSessionType;
};

export default function ScannerEventFooter({
  event,
  title,
  message,
  type = "event",
}: ScannerFooterProps) {
  const isFlagCeremony = type === "flag_ceremony";

  const sessionTitle = isFlagCeremony
    ? "Flag Ceremony"
    : event?.name ?? title;

  const description = isFlagCeremony
    ? "Scan student faces to record their flag ceremony attendance."
    : event
      ? "Scan student faces to record their attendance for this event."
      : message;

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>CURRENT SESSION</Text>

      <Text style={styles.title} numberOfLines={1}>
        {sessionTitle}
      </Text>

      <Text style={styles.description} numberOfLines={2}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#18181B",
    borderWidth: 1,
    borderColor: "#27272A",
    borderRadius: 12,
    padding: 14,
    gap: 5,
  },
  eyebrow: {
    color: "#A1A1AA",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 0.8,
  },
  title: {
    color: "#FAFAFA",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: -0.2,
  },
  description: {
    color: "#A1A1AA",
    fontSize: 11,
    lineHeight: 16,
  },
});
