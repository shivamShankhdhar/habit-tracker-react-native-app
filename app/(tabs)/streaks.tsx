import { StreakCard } from "@/components/streakCard";
import {
  client,
  DATABASE_ID,
  databases,
  HABITS_COMPLETION_TABLE_ID,
  HABITS_TABLE_ID,
  RealtimeResponse,
} from "@/lib/appwrite";
import { useAuth } from "@/store/auth-context";
import { Habit, ICompletedTodaysHabit } from "@/types/database.type";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Query } from "react-native-appwrite";
import { Button, Text } from "react-native-paper";

const Streaks = () => {
  const router = useRouter();
  const [habits, setHabits] = React.useState<Habit[]>([]);
  const [completedHabits, setCompletedHabits] = React.useState<
    ICompletedTodaysHabit[]
  >([]);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const habitsChannel = [
        `databases.${DATABASE_ID}.collections.${HABITS_TABLE_ID}.documents`,
      ];

      const habitsSubscription = client.subscribe(
        habitsChannel,
        (response: RealtimeResponse) => {
          if (
            response.events.includes(
              "databases.*.collections.*.documents.*.create"
            )
          ) {
            getHabits();
          } else if (
            response.events.includes(
              "databases.*.collections.*.documents.*.update"
            )
          ) {
            getHabits();
          } else if (
            response.events.includes(
              "databases.*.collections.*.documents.*.delete"
            )
          ) {
            getHabits();
          }
        }
      );

      const completionHabitsChannel = [
        `databases.${DATABASE_ID}.collections.${HABITS_COMPLETION_TABLE_ID}.documents`,
      ];

      const completionHabitsSubscription = client.subscribe(
        completionHabitsChannel,
        (response: RealtimeResponse) => {
          if (
            response.events.includes(
              "databases.*.collections.*.documents.*.create"
            )
          ) {
            getHabitsCompleted();
          }

          // Refresh habits list on any change
        }
      );
      getHabits();
      getHabitsCompleted();

      return () => {
        habitsSubscription();
        completionHabitsSubscription();
      };
    }
  }, [user]);

  const getHabits = async () => {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        HABITS_TABLE_ID,
        [Query.equal("user_id", user?.$id || [])]
      );

      // Map each document to Habit type
      // const habitsResponse: Habit[] = response.documents.map((doc) => ({
      //   user_id: doc.user_id,
      //   id: doc.$id,
      //   title: doc.title,
      //   description: doc.description,
      //   frequency: doc.frequency,
      //   streak_count: doc.streak_count,
      //   last_completed: doc.last_completed,
      //   createdAt: doc.createdAt,
      //   updatedAt: doc.updatedAt,
      // }));
      setHabits(response.documents as unknown as Habit[]);
    } catch (error: any) {
      console.log("error in fetching habits today", error.message);
    }
  };

  const getHabitsCompleted = async () => {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        HABITS_COMPLETION_TABLE_ID,
        [Query.equal("user_id", user?.$id || [])]
      );

      // Merge completion with matching habit details
      const completedHabitsResponse = response.documents;

      setCompletedHabits(
        completedHabitsResponse as unknown as ICompletedTodaysHabit[]
      );
    } catch (error: any) {
      console.log("error in fetching completed habits today", error.message);
    }
  };

  interface StreakData {
    streak: number;
    bestStreak: number;
    total: number;
  }

  const getStreakData = (habitId: string): StreakData => {
    const habitCompletions = completedHabits
      ?.filter((h) => h.habit_id === habitId)
      .sort(
        (h1, h2) =>
          new Date(h1.$createdAt).getTime() - new Date(h2.$createdAt).getTime()
      );

    console.log("habit complitions", habitCompletions);
    if (habitCompletions?.length === 0) {
      return {
        streak: 0,
        bestStreak: 0,
        total: 0,
      };
    }

    // BUILD STREAK DATA

    let streak = 0;
    let bestStreak = 0;
    let total = habitCompletions?.length;

    let lastDate: Date | null = null;
    let currentStreak = 0;

    habitCompletions?.forEach((h) => {
      const date = new Date(h.$createdAt);
      if (lastDate) {
        const diff =
          (date.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24);
        if (diff <= 1.5) {
          currentStreak += 1;
        } else {
          currentStreak = 1;
        }
      } else {
        currentStreak = 1;
      }
      if (currentStreak > bestStreak) bestStreak = currentStreak;
      streak = currentStreak;
      lastDate = date;
    });

    return {
      streak,
      bestStreak,
      total,
    };
  };

  const habitStreaks = habits.map((habit) => {
    const { streak, bestStreak, total } = getStreakData(habit.$id);
    return { habit, streak, bestStreak, total };
  });

  const rankedHabit = habitStreaks.sort(
    (h1, h2) => h2.bestStreak - h1.bestStreak
  );

  const badgeStyles = [styles.badge1, styles.badge2, styles.badge3];

  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>Habit Streaks </Text>
      {rankedHabit.length > 0 && (
        <View style={styles.rankingContainer}>
          <Text style={styles.rankingTitle}>🏅 Top Streaks</Text>
          {rankedHabit.slice(0, 3).map((item, key) => (
            <View
              key={key}
              style={[
                styles.rankingRow,
                rankedHabit.length > 1 &&
                  key < 3 &&
                  key !== rankedHabit.length - 1 &&
                  styles.bottomBorder,
              ]}
            >
              <View style={[styles.rankingBadge, badgeStyles[key]]}>
                <Text style={styles.rankingBadgeText}>{key + 1}</Text>
              </View>
              <Text style={styles.rankingBadgeHabit}>{item.habit.title}</Text>
              <Text style={styles.rankingStreak}>{item.bestStreak}</Text>
            </View>
          ))}
        </View>
      )}
      {habits.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>
            No habits yet! Add your first habit
          </Text>
          <Button
            mode="contained"
            onPress={() => {
              router.push("/add-habit");
            }}
            style={{ marginTop: 16 }}
          >
            Add Habit
          </Button>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {rankedHabit.map(({ habit, streak, bestStreak, total }, key) => {
            // console.log(key === 0 && h.description);
            return (
              <StreakCard
                key={key}
                data={{
                  title: habit.title,
                  description: habit?.description,
                  streak,
                  bestStreak,
                  total,
                  createdAt: habit.$createdAt,
                  updatedAt: habit.$updatedAt,
                }}
                index={key}
              />
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

export default Streaks;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 16,
  },
  headerText: {
    marginBottom: 16,
    fontWeight: "bold",
    fontSize: 25,
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: 16,
    color: "#666666",
  },
  rankingContainer: {
    marginBottom: 24,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderColor: "#f0f0f0",
  },
  rankingTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  rankingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    paddingBottom: 8,
  },
  bottomBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  rankingBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    backgroundColor: "#e0e0e0",
  },
  badge1: { backgroundColor: "#ffd700" },
  badge2: { backgroundColor: "#c0c0c0" },
  badge3: { backgroundColor: "#cd7f32" },
  rankingBadgeText: {
    fontWeight: "bold",
    color: "#fff",
    fontSize: 15,
  },
  rankingBadgeHabit: {
    flex: 1,
    fontSize: 15,
    color: "#333",
    fontWeight: 600,
  },
  rankingStreak: {
    fontSize: 14,
    color: "#7c4dff",
    fontWeight: "bold",
  },
});
