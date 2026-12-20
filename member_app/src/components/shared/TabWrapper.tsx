
import React, { ReactNode } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { EaseView } from "react-native-ease";
import { theme } from "@/utils/theme";

interface TabScreenProps {
  children: ReactNode;
  loading?: boolean;
  loadingMinHeight?: number;
  contentStyle?: StyleProp<ViewStyle>;
  scrollEnabled?: boolean;
  showsVerticalScrollIndicator?: boolean;
  horizontalPadding?: number;
  paddingTop?: number;
  paddingBottom?: number;
  gap?: number;
  useScrollView?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void | Promise<void>;
}

export function TabWrapper({
  children,
  loading = false,
  loadingMinHeight = 400,
  contentStyle,
  scrollEnabled = true,
  showsVerticalScrollIndicator = false,
  horizontalPadding = 15,
  paddingTop = 0,
  paddingBottom = 30,
  gap = 20,
  useScrollView = true,
  refreshing = false,
  onRefresh,
}: TabScreenProps) {
  const content = loading ? (
    <View
      style={[
        styles.loaderContainer,
        {
          minHeight: loadingMinHeight,
          paddingHorizontal: horizontalPadding,
        },
      ]}
    >
      <ActivityIndicator size="small" color={theme.primary} />
    </View>
  ) : (
    <EaseView
      initialAnimate={{
        opacity: 0,
        translateY: 14,
      }}
      animate={{
        opacity: 1,
        translateY: 0,
      }}
      transition={{
        type: "timing",
        duration: 380,
        easing: "easeOut",
      }}
      style={[
        styles.childrenContainer,
        {
          gap,
          paddingHorizontal: horizontalPadding,
          paddingTop,
          paddingBottom,
        },
        contentStyle,
      ]}
    >
      {children}
    </EaseView>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#05080F" />

      {useScrollView ? (
        <ScrollView
          scrollEnabled={scrollEnabled}
          showsVerticalScrollIndicator={showsVerticalScrollIndicator}
          bounces
          alwaysBounceVertical
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={theme.primary}
                colors={[theme.primary]}
              />
            ) : undefined
          }
          contentContainerStyle={styles.scrollContent}
        >
          {content}
        </ScrollView>
      ) : (
        <View style={styles.listContainer}>{content}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#05080F",
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: "#05080F",
  },
  listContainer: {
    flex: 1,
    backgroundColor: "#05080F",
  },
  childrenContainer: {
    width: "100%",
  },
  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
