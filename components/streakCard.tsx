import React from "react";
import { StyleSheet, View } from "react-native";
import { Card, Text } from "react-native-paper";
interface Props {
  title: string;
  description?: String;
  streak: number;
  bestStreak: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export const StreakCard = ({ data, index }: { data: Props; index: number }) => {
  return (
    <Card style={[styles.card, index === 0 && styles.bestStreakCard]}>
      <Card.Content style={styles.cardContent}>
        <Text variant="titleMedium" style={styles.habitTitle}>
          {data.title}
        </Text>
        <Text style={styles.habitDescription}>
          {data.description || "this is the description"}
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.statsBadge}>
            <Text style={styles.statsBadgeText}>🔥 {data.streak}</Text>
            <Text style={styles.statsBadgeLabel}>Current</Text>
          </View>

          <View style={styles.statsBadgeGold}>
            <Text style={styles.statsBadgeText}>🏆 {data.bestStreak}</Text>
            <Text style={styles.statsBadgeLabel}>Best</Text>
          </View>

          <View style={styles.statsBadgeGreen}>
            <Text style={styles.statsBadgeText}>✅ {data.total}</Text>
            <Text style={styles.statsBadgeLabel}>Total</Text>
          </View>
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 18,
    padding: 10,
    borderRadius: 18,
    backgroundColor: "#fff",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "#f0f0f0",
    overflow: "hidden",
  },
  bestStreakCard: {
    borderWidth: 2,
    borderColor: "#7c4dff",
  },
  cardContent: {
    // flex: 1,
    padding: 0,
    // borderRadius: 16,
  },
  habitTitle: {
    fontWeight: "bold",
    fontSize: 20,
    marginBottom: 2,
  },

  habitDescription: {
    fontSize: 16,
    color: "#6c6c80",
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  statsBadge: {
    backgroundColor: "#fff3e0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    minWidth: 60,
  },

  statsBadgeGold: {
    backgroundColor: "#fffde7",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    minWidth: 60,
  },

  statsBadgeGreen: {
    backgroundColor: "#e8f5e9",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    minWidth: 60,
  },
  statsBadgeText: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#22223b",
  },

  statsBadgeLabel: {
    fontSize: 11,
    color: "888",
    marginTop: 2,
    fontWeight: 500,
  },
});
