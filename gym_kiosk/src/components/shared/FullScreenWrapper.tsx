
import React, { ReactNode } from "react";
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EaseView } from "react-native-ease";
import { ArrowLeft } from "lucide-react-native";
import { router } from "expo-router";
import { theme } from "@/features/utils/theme";

interface FullScreenWrapperProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  rightContent?: ReactNode;
  headerContent?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  scrollEnabled?: boolean;
  useScrollView?: boolean;
  showsVerticalScrollIndicator?: boolean;
  horizontalPadding?: number;
  paddingTop?: number;
  paddingBottom?: number;
  gap?: number;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function FullScreenWrapper({
  title,
  subtitle,
  children,
  rightContent,
  headerContent,
  contentStyle,
  scrollEnabled = true,
  useScrollView = true,
  showsVerticalScrollIndicator = false,
  horizontalPadding = 15,
  paddingTop = 14,
  paddingBottom = 10,
  gap = 20,
  refreshing = false,
  onRefresh,
}: FullScreenWrapperProps) {
  const insets = useSafeAreaInsets();

  const content = (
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
        duration: 600,
        easing: "easeOut",
      }}
      style={[
        styles.childrenContainer,
        { gap },
      ]}
    >
      {children}
    </EaseView>
  );

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <StatusBar barStyle="dark-content" />

      {headerContent ? (
        <View style={styles.customHeader}>
          {headerContent}
        </View>
      ) : (
        <View style={styles.header}>
          <View style={styles.left}>
            <TouchableOpacity
              onPress={() => router.back()}
              activeOpacity={0.7}
              style={styles.backButton}
            >
              <ArrowLeft
                size={19}
                color={theme.textSub}
                strokeWidth={2}
              />
            </TouchableOpacity>

            <View style={styles.textContainer}>
              <Text
                style={styles.title}
                numberOfLines={1}
              >
                {title}
              </Text>

              {subtitle && (
                <Text
                  style={styles.subtitle}
                  numberOfLines={1}
                >
                  {subtitle}
                </Text>
              )}
            </View>
          </View>

          {rightContent && (
            <View style={styles.right}>
              {rightContent}
            </View>
          )}
        </View>
      )}

      {useScrollView ? (
        <ScrollView
          scrollEnabled={scrollEnabled}
          showsVerticalScrollIndicator={showsVerticalScrollIndicator}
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
          contentContainerStyle={[
            styles.content,
            {
              paddingHorizontal: horizontalPadding,
              paddingTop,
              paddingBottom,
            },
            contentStyle,
          ]}
        >
          {content}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.fullScreenContent,
            contentStyle,
          ]}
        >
          {content}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  header: {
    minHeight: 64,
    paddingHorizontal: 15,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "transparent",
  },
  customHeader: {
    backgroundColor: theme.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  left: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    width: 37,
    height: 37,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    marginRight: 11,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.text,
    letterSpacing: -0.2,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 10.5,
    fontWeight: "500",
    color: theme.textMuted,
  },
  right: {
    marginLeft: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flexGrow: 1,
  },
  fullScreenContent: {
    flex: 1,
  },
  childrenContainer: {
    flex: 1,
  },
});
