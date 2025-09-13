import { useAuth } from "@/store/auth-context";
import { router } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";

import { Button, Text, TextInput, useTheme } from "react-native-paper";

const AuthScreen = () => {
  const [page, setPage] = useState<"login" | "sign-up">("login");

  const [email, setEmail] = useState<string | null>(null);
  const [password, setPassword] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);

  const theme = useTheme();

  const { signIn, signUp } = useAuth();

  const handleSwitchMode = () => {
    setPage((prev) => (prev === "login" ? "sign-up" : "login"));
  };

  const handleAuth = async () => {
    if (!email && !password) {
      setError("Please enter email and password both are required.");
      return;
    } else if (!email) {
      setError("Please enter email.");
      return;
    } else if (!password) {
      setError("Please enter password.");
      return;
    } else if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    } else {
      setError(null);

      if (page === "login") {
        const error = await signIn(email, password);
        if (error) {
          setError(error);
          return;
        }
      } else {
        const error = await signUp(email, password);
        if (error) {
          setError(error);
          return;
        }
      }
      router.replace("/");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View
        style={styles.content}

        // style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <Text style={styles.title} variant="headlineMedium">
          {page === "login" ? "Welcome Back" : "Create Account"}
        </Text>
        <TextInput
          style={styles.input}
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="example@gmail.com"
          mode="outlined"
          onChangeText={(text) => setEmail(text)}
        />

        <TextInput
          style={styles.input}
          label="Password"
          autoCapitalize="none"
          secureTextEntry
          placeholder="********"
          mode="outlined"
          onChangeText={(text) => setPassword(text)}
        />
        {error && <Text style={{ color: theme.colors.error }}>{error}</Text>}
        <View>
          <Button mode="contained" style={styles.button} onPress={handleAuth}>
            {page === "login" ? "Login" : "Sign Up"}
          </Button>
          {page === "login" && (
            <Button mode="text" onPress={handleSwitchMode}>
              Forgot Password? Reset
            </Button>
          )}
          <Button mode="text" onPress={handleSwitchMode}>
            {page === "login"
              ? "Not yet registered? Sign Up"
              : "Already have an account? Login"}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default AuthScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    // gap: 5,
  },
  title: {
    textAlign: "center",
    marginBottom: 24,
  },
  input: {
    marginBottom: 6,
    backgroundColor: "#ffffff",
  },
  button: {
    // textAlign: "center",
    marginTop: 8,
  },
});
