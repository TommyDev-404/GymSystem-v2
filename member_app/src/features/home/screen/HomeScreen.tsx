import { useEffect, useMemo, useRef, useState } from "react";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { router } from "expo-router";
import {
  Calendar,
  CalendarCheck,
  Clock3,
  Dumbbell,
  Flame,
  MapPin,
  Trophy,
  UsersRound,
} from "lucide-react-native";
import { TabWrapper } from "@/components/shared/TabWrapper";
import { useAuth } from "@/context/AuthContext";
import { GreetingHeader } from "@/features/home/components/GreetingHeader";
import { MembershipCard } from "@/features/home/components/MembershipCard";
import { StatsRow } from "@/features/home/components/StatsRow";
import { QuickActionsGrid } from "@/features/home/components/QuickActionsGrid";
import { ActivityList } from "@/features/home/components/ActivityList";
import { theme } from "@/utils/theme";
import { GoalBottomSheet } from "../components/GoalBottomSheet";
import { GoalStatusCard } from "../components/GoalStatusCard";
import { ProgressCard } from "../components/ProgressCard";
import {
  useGetFitnessGoal,
  useGetMemberDashboardData,
  useGetMemberRecentActivity,
} from "../hook/useHome";
import { MemberDashboard, WeightGoal } from "../types/HomeTypes";
import { useGetProfileInfo } from "@/features/profile/hook/useProfile";

export default function HomeScreen() {
  const { memberIDs } = useAuth();

  const [goal, setGoal] = useState<WeightGoal | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const goalSheetRef = useRef<BottomSheetModal>(null);
  const updateGoalSheetRef = useRef<BottomSheetModal>(null);

  const { data: profileInfo, isLoading: profileLoading, refetch: refetchProfile } = useGetProfileInfo(memberIDs?.user_id!);
  const { data: dashboardData = {} as MemberDashboard, isLoading: dashboardLoading, refetch: refetchDashboard } = useGetMemberDashboardData(profileInfo?.member_id!);
  const { data: recentActivity = [], isLoading: recentLoading, refetch: refetchRecentActivity } = useGetMemberRecentActivity(profileInfo?.member_id!);
  const { data: memberWeightGoal, isLoading: weightGoalLoading, refetch: refetchWeightGoal } = useGetFitnessGoal(profileInfo?.member_id!);

  useEffect(() => {
    setGoal(memberWeightGoal ?? null);
  }, [memberWeightGoal]);

  const handleRefresh = async () => {
    console.log("🔄 Home refresh triggered");

    setRefreshing(true);

    try {
      await refetchProfile();

      await Promise.all([
        refetchDashboard(),
        refetchRecentActivity(),
        refetchWeightGoal(),
      ]);

      console.log("✅ Home refresh finished");
    } catch (error) {
      console.error("❌ Home refresh failed:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const stats = [
    {
      value: 18,
      label: "Total Visits",
      color: "#60A5FA",
      icon: CalendarCheck,
    },
    {
      value: "32h",
      label: "Hours Spent",
      color: "#34D399",
      icon: Clock3,
    },
    {
      value: "5 days",
      label: "Day Streak",
      color: "#F59E0B",
      icon: Flame,
    },
  ];
  
  const actions = useMemo(
    () => [
      {
        label: "Workout Tutorials",
        description: "Explore exercises and workout guides.",
        icon: Dumbbell,
        color: "#60A5FA",
        onPress: () => router.push("/(app)/workout-tutorial"),
      },
      {
        label: "Rewards",
        description: "Redeem points for gym rewards.",
        icon: Trophy,
        color: "#FBBF24",
        onPress: () =>
          router.push({
            pathname: "/(app)/rewards",
            params: {
              memberId: String(profileInfo?.member_id ?? ""),
            },
          }),
      },
      {
        label: "Attendance",
        description: "View all your gym visit history throughout the year.",
        icon: CalendarCheck,
        color: "#34D399",
        onPress: () => router.push("/(app)/attendance"),
      },
      {
        label: "Refer a Friend",
        description: "Invite friends to join IRON GYM.",
        icon: UsersRound,
        color: "#A78BFA",
        onPress: () =>
          router.push({
            pathname: "/(app)/referral",
            params: {
              memberId: String(profileInfo?.member_id ?? ""),
            },
          }),
      },
    ],
    [profileInfo?.member_id]
  );

  const loading =
    dashboardLoading ||
    recentLoading ||
    weightGoalLoading ||
    profileLoading;

  return (
    <>
      <TabWrapper
        loading={false}
        horizontalPadding={15}
        gap={20}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      >
        <GreetingHeader username={profileInfo?.username! ?? "Guest"} />

        <MembershipCard
          plan={dashboardData?.plan}
          membership_start={dashboardData?.membership_start!}
          expiry={dashboardData?.expiry!}
          membershipStatus={dashboardData?.membershipStatus}
          engagementStatus={dashboardData?.engagementStatus}
          points={dashboardData?.points}
        />

        <StatsRow stats={stats} />

      {/*
        {goal ? (
          <ProgressCard
            goalType={goal.goal_type}
            startingWeight={goal.start_weight}
            currentWeight={goal.current_weight}
            goalWeight={goal.target_weight}
            percentage={goal.progress_percentage}
            onPress={() => updateGoalSheetRef.current?.present()}
            onHistoryPress={() =>
              router.push({
                pathname: "/(app)/fitness-history",
                params: {
                  goalId: String(goal.id),
                },
              })
            }
            onNewGoalPress={() => goalSheetRef.current?.present()}
            onGuidePress={() => router.push("/(app)/fitness-guide")}
          />
        ) : (
          <GoalStatusCard
            onPress={() => goalSheetRef.current?.present()}
          />
        )}
        */}

        <QuickActionsGrid actions={actions} />

        <ActivityList activities={recentActivity} />
      </TabWrapper>

      <GoalBottomSheet
        modalRef={goalSheetRef}
        title="Set Weight Goal"
        subtitle="Define your target weight and start tracking progress"
        buttonText="Save Goal"
        onClose={() => {}}
        mode="CREATE"
      />
    </>
  );
}
