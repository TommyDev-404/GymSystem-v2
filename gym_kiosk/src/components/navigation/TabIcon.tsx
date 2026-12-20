import { StyleSheet, View } from "react-native";
import { EaseView } from "react-native-ease";
import { House } from "lucide-react-native";
import { theme } from "@/features/utils/theme";

type TabIconProps = {
  focused: boolean;
  Icon: typeof House;
};

export default function TabIcon({
  focused,
  Icon,
}: TabIconProps) {
  return (
    <View style={styles.icon}>
      <EaseView
        initialAnimate={{ opacity: 1, scale: 1 }}
        animate={{
          opacity: focused ? 0 : 1,
          scale: focused ? 0.9 : 1,
        }}
        transition={{
          type: "timing",
          duration: 160,
          easing: "easeOut",
        }}
        style={styles.iconLayer}
      >
        <Icon
          size={19}
          color={theme.textMuted}
          strokeWidth={2}
        />
      </EaseView>

      <EaseView
        initialAnimate={{ opacity: 0, scale: 0.8 }}
        animate={{
          opacity: focused ? 1 : 0,
          scale: focused ? 1 : 0.8,
        }}
        transition={{
          type: "timing",
          duration: 180,
          easing: "easeOut",
        }}
        style={styles.iconLayer}
      >
        <Icon
          size={19}
          color={theme.primary}
          strokeWidth={2.6}
          fill={focused ? theme.primary : "none"}
          fillOpacity={focused ? 0.12 : 0}
        />
      </EaseView>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 30,
    height: 23,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  iconLayer: {
    position: "absolute",
    width: 30,
    height: 23,
    alignItems: "center",
    justifyContent: "center",
  },
});
