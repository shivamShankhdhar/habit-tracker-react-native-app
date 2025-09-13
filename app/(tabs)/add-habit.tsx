import { DATABASE_ID, databases, HABITS_TABLE_ID } from "@/lib/appwrite";
import { useAuth } from "@/store/auth-context";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, StyleSheet, View } from "react-native";
import { ID } from "react-native-appwrite";
import { Button, SegmentedButtons, TextInput } from "react-native-paper";

const frequencies = ["daily", "weekly", "monthly"];
type Frequency = "daily" | "weekly" | "monthly";

const AddHabit = () => {
  const router = useRouter();
  const [title, setTitle] = React.useState<string | null>(null);
  const [description, setDescription] = React.useState<string | null>(null);
  const [frequency, setFrequency] = React.useState<Frequency>("daily");

  const { user } = useAuth();
  const handleSubmit = async () => {
    if (!title || !description) return Alert.alert("Please fill all fields");

    if (!user) return;
    try {
      await databases.createDocument(
        DATABASE_ID,
        HABITS_TABLE_ID,
        ID.unique(),
        {
          user_id: user.$id,
          title,
          description,
          frequency,
          streak_count: 0,
          last_completed: new Date().toISOString(),
          // createdAt: new Date().toISOString(),
        }
      );
      setTitle(null);
      setDescription(null);
      setFrequency("daily");

      router.replace("/");
    } catch (error) {
      console.log("Error creating habit:", error);
      Alert.alert(
        "There was an error creating the habit. Please try again",
        (error as Error).message
      );
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        label="Title"
        mode="outlined"
        value={title || ""}
        onChangeText={(text) => setTitle(text)}
      />
      <TextInput
        style={styles.input}
        label="Description"
        mode="outlined"
        value={description || ""}
        onChangeText={(text) => setDescription(text)}
      />
      <View style={styles.frequencyContainer}>
        <SegmentedButtons
          value={frequency}
          onValueChange={(value) => setFrequency(value as Frequency)}
          buttons={frequencies.map((freq) => ({
            value: freq.toLowerCase(),
            label: freq.charAt(0).toUpperCase() + freq.slice(1),
          }))}
          style={styles.segmentedButtons}
        />
      </View>
      <Button
        style={styles.button}
        mode="contained"
        disabled={!title || !description}
        onPress={handleSubmit}
      >
        Add Habit
      </Button>
    </View>
  );
};

export default AddHabit;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
  },
  input: {
    backgroundColor: "#ffffff",
    marginBottom: 16,
  },
  frequencyContainer: {
    marginBottom: 24,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
});
