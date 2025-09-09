import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import React, { use, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  ScrollView,
  Text,
  View,
  StyleSheet,
  Image,
  TextInput,
  Pressable,
  Platform,
} from "react-native";
import {
  ALERT_TYPE,
  AlertNotificationRoot,
  Toast,
} from "react-native-alert-notification";

const PUBLIC_URL = "https://f9fee68a9a86.ngrok-free.app";

export default function SignInScreen() {
  const navigation = useNavigation<any>();
  const [getEmail, setEmail] = useState("");
  const [getPassword, setPassword] = useState("");

  useEffect(() => {
    const checkUser = async () => {
      try {
        const userEmail = await AsyncStorage.getItem("userEmail");
        if (userEmail !== null) {
          navigation.replace("Home");
        }
      } catch (e) {
        console.log("AsyncStorage error", e);
      }
    };
    checkUser();
  }, []);

  return (
    <AlertNotificationRoot>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.logoContainer}>
            <Image
              style={styles.logo}
              source={require("./assets/todologo.png")}
            />
            <Text style={styles.title}>Sign In</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              inputMode="email"
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              onChangeText={setEmail}
              value={getEmail}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              secureTextEntry
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#999"
              onChangeText={setPassword}
              value={getPassword}
            />

            <Pressable
              style={styles.button}
              onPress={async () => {
                const loginDetails = { email: getEmail, password: getPassword };
                const response = await fetch(PUBLIC_URL + "/ToDo/SignIn", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(loginDetails),
                });

                if (response.ok) {
                  const json = await response.json();
                  if (json.status) {
                    const user = json.user;
                    if (user == null) {
                      Toast.show({
                        type: ALERT_TYPE.DANGER,
                        title: "Somthing went wrong",
                        textBody: json.message,
                      });
                    } else {
                      Toast.show({
                        type: ALERT_TYPE.SUCCESS,
                        title: "Login Successful",
                        textBody: "Logged in successfully",
                      });
                      await AsyncStorage.setItem("userEmail", user.email);
                      navigation.replace("Home");
                    }
                  } else {
                    Toast.show({
                      type: ALERT_TYPE.DANGER,
                      title: "Login Failed",
                      textBody: json.message,
                    });
                  }
                } else {
                  Toast.show({
                    type: ALERT_TYPE.DANGER,
                    title: "Login Failed",
                    textBody: "An error occurred. Please try again.",
                  });
                }
              }}
            >
              <Text style={styles.btnText}>Sign In</Text>
            </Pressable>

            <Pressable style={styles.secondaryButton} onPress={() => navigation.replace("Signup")}>
              <Text style={styles.secondaryBtnText}>Create Account</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AlertNotificationRoot>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f4f6f9",
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: "#6C63FF",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#6C63FF",
    marginTop: 10,
    letterSpacing: 1,
  },
  form: {
    width: "100%",
    marginTop: 20,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2C3E50",
    marginBottom: 6,
  },
  input: {
    fontSize: 16,
    padding: 12,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#6C63FF",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  btnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#6C63FF",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 15,
  },
  secondaryBtnText: {
    color: "#6C63FF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
