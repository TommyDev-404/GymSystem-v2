import { CheckCircle2, Info, XCircle } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";

type ToastProps = {
  text1?: string;
  text2?: string;
};

function ToastContent({
  text1,
  text2,
  type,
}: ToastProps & { type: "success" | "error" | "info" }) {
  const Icon =
    type === "success"
      ? CheckCircle2
      : type === "error"
        ? XCircle
        : Info;

   const iconColor =
      type === "success"
         ? "#4ADE80"
         : type === "error"
         ? "#F87171"
         : "#FB923C";

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Icon size={21} color={iconColor} strokeWidth={1.8} />
      </View>

      <View style={styles.content}>
        {!!text1 && <Text style={styles.title}>{text1}</Text>}
        {!!text2 && <Text style={styles.message}>{text2}</Text>}
      </View>
    </View>
  );
}

export const toastConfig = {
  success: (props: ToastProps) => (
    <ToastContent {...props} type="success" />
  ),
  error: (props: ToastProps) => (
    <ToastContent {...props} type="error" />
  ),
  info: (props: ToastProps) => (
    <ToastContent {...props} type="info" />
  ),
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#18181B",
    borderWidth: 1,
    borderColor: "#27272A",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    gap: 12,
    minHeight: 68,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: "#27272A",
      alignItems: "center",
      justifyContent: "center",
   },
  content: {
    flex: 1,
    gap: 3,
  },
  title: {
    color: "#FAFAFA",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  message: {
    color: "#A1A1AA",
    fontSize: 12,
    lineHeight: 17,
  },
});