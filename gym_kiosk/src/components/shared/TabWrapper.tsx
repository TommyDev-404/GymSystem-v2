
import React, { type ReactNode } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { EaseView } from "react-native-ease";

import { theme } from "@/features/utils/theme";

interface TabWrapperProps {
  children: ReactNode;
  scroll?: boolean;
  horizontalPadding?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  showVerticalScrollIndicator?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export default function TabWrapper({
  children,
  scroll = true,
  horizontalPadding = true,
  contentContainerStyle,
  showVerticalScrollIndicator = false,
  refreshing = false,
  onRefresh,
}: TabWrapperProps) {
  return (
    <View style={styles.safe}>
      <View style={styles.root}>
        <EaseView
          initialAnimate={{
            opacity: 0,
            translateY: -12,
          }}
          animate={{
            opacity: 1,
            translateY: 0,
          }}
          transition={{
            type: "timing",
            duration: 420,
            easing: "easeOut",
          }}
          style={styles.animation}
        >
          {scroll ? (
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={[
                styles.scrollContent,
                horizontalPadding && styles.horizontalPadding,
                contentContainerStyle,
              ]}
              showsVerticalScrollIndicator={showVerticalScrollIndicator}
              refreshControl={
                onRefresh ? (
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor="#57534E"
                    colors={["#57534E"]}
                  />
                ) : undefined
              }
            >
              {children}
            </ScrollView>
          ) : (
            <View
              style={[
                styles.content,
                horizontalPadding && styles.horizontalPadding,
              ]}
            >
              {children}
            </View>
          )}
        </EaseView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  root: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  animation: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 50,
  },
  horizontalPadding: {
    paddingHorizontal: 16,
  },
  content: {
    flex: 1,
  },
});
