import {
  client,
  DATABASE_ID,
  databases,
  HABITS_COMPLETION_TABLE_ID,
  HABITS_TABLE_ID,
  RealtimeResponse,
} from "@/lib/appwrite";
import { useAuth } from "@/store/auth-context";
import { Habit } from "@/types/database.type";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { ID, Query } from "react-native-appwrite";
import { Swipeable } from "react-native-gesture-handler";
import { Button, Surface, Text } from "react-native-paper";

export default function Index() {
  const router = useRouter();
  const { signOut, user } = useAuth();
  const [habits, setHabits] = React.useState<Habit[]>([]);
  const [completedTodaysHabits, setCompletedTodaysHabits] = React.useState<
    string[]
  >([]);

  const swipableUseRef = useRef<{ [key: string]: Swipeable | null }>({});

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
            getHabitsCompletedToday();
          }

          // Refresh habits list on any change
        }
      );
      getHabits();
      getHabitsCompletedToday();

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

      setHabits(response.documents as unknown as Habit[]);
    } catch (error: any) {
      console.log("error in fetching habits today", error.message);
    }
  };

  const getHabitsCompletedToday = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const response = await databases.listDocuments(
        DATABASE_ID,
        HABITS_COMPLETION_TABLE_ID,
        [
          Query.equal("user_id", user?.$id || []),
          Query.greaterThanEqual("$updatedAt", today.toISOString()),
        ]
      );

      setCompletedTodaysHabits(response.documents.map((c) => c.habit_id));
    } catch (error: any) {
      console.log("error in fetching completed habits today", error.message);
    }
  };

  const isHabitCompleted = (habitId: string) =>
    completedTodaysHabits.includes(habitId);

  const handleDeleteHabit = async (id: string) => {
    try {
      await databases.deleteDocument(DATABASE_ID, HABITS_TABLE_ID, id);
    } catch (error) {
      console.log(error);
    }

    // Alert.alert("Deleted", `Habit deleted succesfully - ${id}`);
  };

  const handleCompleteHabit = async (id: string) => {
    if (!user) return;
    else if (isHabitCompleted(id)) {
      return Alert.alert(
        "Already completed",
        "Streak for this is already completed."
      );
    }
    try {
      // ADD INTO COMPETION TABLE

      await databases.createDocument(
        DATABASE_ID,
        HABITS_COMPLETION_TABLE_ID,
        ID.unique(),
        {
          habit_id: id,
          user_id: user?.$id,
        }
      );
      // console.log("creation is completed in completion table");
      const habit = habits.find((h) => h.$id === id);

      if (!habit) return;
      await databases.updateDocument(DATABASE_ID, HABITS_TABLE_ID, id, {
        streak_count: habit.streak_count + 1,
      });
      // console.log("updation is completed in habits table");
    } catch (error) {
      console.log(error);
    }
  };

  const renderLeftActions = () => (
    <View style={styles.swipableActionRight}>
      <MaterialCommunityIcons
        name="trash-can-outline"
        size={32}
        color={"#fff"}
      />
    </View>
  );

  const renderRightActions = (habit_id: string) => (
    <View style={styles.swipableActionLeft}>
      {isHabitCompleted(habit_id) ? (
        <Text style={{ color: "#fff" }}>completed</Text>
      ) : (
        <MaterialCommunityIcons
          name="check-circle-outline"
          size={32}
          color={"#fff"}
        />
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText} variant="headlineSmall">
          Today's Habits
        </Text>
        <Button
          mode="text"
          icon={"logout"}
          textColor="#000"
          onPress={() => {
            signOut();
            router.replace("/authScreen");
          }}
        >
          Sign Out
        </Button>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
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
          // <View>
          habits.map((habit) => (
            <Swipeable
              ref={(ref) => {
                swipableUseRef.current[habit.$id] = ref;
              }}
              key={habit.$id}
              overshootLeft={false}
              overshootRight={false}
              renderLeftActions={renderLeftActions}
              renderRightActions={() => renderRightActions(habit.$id)}
              onSwipeableOpen={(direction) => {
                if (direction === "left") {
                  handleDeleteHabit(habit.$id);
                } else if (direction === "right") {
                  handleCompleteHabit(habit.$id);
                }

                swipableUseRef.current[habit.$id]?.close();
              }}
            >
              <Surface
                elevation={0}
                style={[
                  styles.card,
                  isHabitCompleted(habit.$id) && styles.cardCompletedHabit,
                ]}
              >
                <View style={styles.cardContainer}>
                  <View style={{ flex: 1, justifyContent: "space-between" }}>
                    <Text variant="titleMedium" style={styles.cardTitle}>
                      {habit.title}
                    </Text>
                  </View>
                  {habit.description ? (
                    <Text variant="bodyMedium" style={styles.cardDescription}>
                      {habit.description}
                    </Text>
                  ) : null}
                  <View style={styles.cardFooter}>
                    <View style={styles.streakBadge}>
                      <MaterialCommunityIcons
                        name="fire"
                        color={habit.streak_count > 0 ? "#ff9800" : "gray"}
                        size={18}
                      />
                      <Text variant="bodySmall" style={styles.streakText}>
                        {habit.streak_count} day streak
                      </Text>
                    </View>
                    <View style={styles.frequencyBadge}>
                      <Text style={styles.frequencyText} variant="bodySmall">
                        {habit.frequency.charAt(0).toUpperCase() +
                          habit.frequency.slice(1)}
                      </Text>
                    </View>
                  </View>
                </View>
              </Surface>
            </Swipeable>
          ))
          // </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  headerText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },
  logoutBtn: {
    color: "#000",
  },
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontWeight: "bold",
  },

  card: {
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },

  cardCompletedHabit: {
    // backgroundColor: "#e53935",
    opacity: 0.6,
  },
  cardContainer: {
    padding: 20,
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#22223b",
  },
  cardDescription: {
    fontSize: 15,
    marginBottom: 16,
    color: "#6c6c80",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff3e0",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  streakText: {
    marginLeft: 6,
    color: "#ff9800",
    fontWeight: "bold",
    fontSize: 12,
  },
  frequencyBadge: {
    backgroundColor: "#ede7f6",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  frequencyText: {
    color: "#7c4dff",
    fontWeight: "bold",
    fontSize: 12,
    // textTransform: "uppercase",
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

  swipableActionLeft: {
    justifyContent: "center",
    alignItems: "flex-end",
    flex: 1,
    backgroundColor: "#4caf50",
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingRight: 16,
  },
  swipableActionRight: {
    justifyContent: "center",
    alignItems: "flex-start",
    flex: 1,
    backgroundColor: "#e53935",
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingLeft: 16,
  },
});
