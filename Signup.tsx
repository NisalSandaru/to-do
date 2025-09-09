import { StatusBar } from "expo-status-bar";
import {
  Alert,
  Button,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Picker } from "@react-native-picker/picker";
import {
  ALERT_TYPE,
  AlertNotificationRoot,
  Dialog,
  Toast,
} from "react-native-alert-notification";
import { useNavigation } from "@react-navigation/native";

const PUBLIC_URL = "https://f9fee68a9a86.ngrok-free.app";

export default function SignUpScreen() {

  const navigation = useNavigation<any>();
  const [getFullName, setFullName] = useState("");
  const [getUserName, setUserName] = useState("");
  const [getEmail, setEmail] = useState("");
  const [getPassword, setPassword] = useState("");
  const [getConfirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {}, []);



  
  return (
    <AlertNotificationRoot>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"} // iOS uses padding, Android height
          keyboardVerticalOffset={80} // adjust if header/nav overlaps
        >
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.logoContainer}>
              <Image
                style={styles.logo}
                source={require("./assets/todologo.png")}
              />
              <View style={styles.header}>
                <Text style={styles.title}>Create Account</Text>
                <Text style={styles.subTitle}>
                  Fill in the information to create your account.
                </Text>
              </View>
            </View>

            <View style={styles.form}>
              {/* <View style={styles.imageContainer}>
                <Pressable style={styles.imageUploader} onPress={pickImage}>
                  {image ? (
                    <Image
                      source={{ uri: image }}
                      style={styles.profileImage}
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Text style={styles.imageText}>+</Text>
                      <Text style={styles.imageLabel}>Upload Image</Text>
                    </View>
                  )}
                </Pressable>
              </View> */}

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  placeholder="Enter your full name"
                  style={styles.input}
                  value={getFullName}
                  onChangeText={setFullName}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>User name</Text>
                <TextInput
                  placeholder="Enter your User name"
                  style={styles.input}
                  value={getUserName}
                  onChangeText={setUserName}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  placeholder="Enter your Email"
                  style={styles.input}
                  keyboardType="email-address"
                  value={getEmail}
                  onChangeText={setEmail}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  placeholder="Enter Password"
                  style={styles.input}
                  secureTextEntry
                  value={getPassword}
                  onChangeText={setPassword}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Confirm Password</Text>
                <TextInput
                  placeholder="Confirm Password"
                  style={styles.input}
                  secureTextEntry
                  value={getConfirmPassword}
                  onChangeText={setConfirmPassword}
                />
              </View>

              <View style={styles.buttonContainer}>
                <Pressable style={styles.backButton} onPress={() => {navigation.replace("Signin")}}>
                  <Text style={styles.backButtonText}>Sign In</Text>
                </Pressable>

                <Pressable
                  style={styles.saveButton}
                  onPress={async () => {
                    if (
                      !getFullName ||
                      !getUserName ||
                      !getEmail ||
                      !getPassword ||
                      !getConfirmPassword
                    ) {
                      Toast.show({
                        type: ALERT_TYPE.DANGER,
                        title: "Warning",
                        textBody: "Please fill all the fields",
                      });
                      return;
                    }

                    let formData = new FormData();
                    formData.append("fullName", getFullName);
                    formData.append("userName", getUserName);
                    formData.append("email", getEmail);
                    formData.append("password", getPassword);
                    formData.append("confirmPassword", getConfirmPassword);

                    // if (image) {
                    //   formData.append("profileImage", {
                    //     uri: image,
                    //     name: "profile.jpeg",
                    //     type: "image/jpeg",
                    //   } as any);
                    // }
                    const response = await fetch(
                      PUBLIC_URL + "/ToDo/NewAccount",
                      {
                        method: "POST",
                        body: formData,
                        headers: {
                          "Content-Type": "multipart/form-data",
                        },
                      }
                    );
                    if (response.ok) {
                      const json = await response.json();
                      if (json.status) {
                        Toast.show({
                          type: ALERT_TYPE.SUCCESS,
                          title: "Success",
                          textBody: "Account created successfully",
                        });
                        setFullName("");
                        setUserName("");
                        setEmail("");
                        setPassword("");
                        setConfirmPassword("");
                      } else {
                        Toast.show({
                          type: ALERT_TYPE.DANGER,
                          title: "Warning",
                          textBody: json.message,
                        });
                      }
                    } else {
                      Toast.show({
                        type: ALERT_TYPE.DANGER,
                        title: "Error",
                        textBody: "Failed to create account",
                      });
                    }
                  }}
                >
                  <Text style={styles.saveButtonText}>Create Account</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      <StatusBar style="auto" />
    </AlertNotificationRoot>
  );
}

const styles = StyleSheet.create({
  logoContainer: {
    alignItems: "center",
    margin: 20,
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
  // Form wrapper ✅ added back
  form: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB", // soft background
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },

  // Header
  header: {
    alignItems: "center",
    marginBottom: 50,
    marginTop: 30,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: "700",
    color: "#1F2937", // dark gray
    marginBottom: 8,
  },
  subTitle: {
    fontSize: 15,
    color: "#6B7280", // muted gray
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 320,
  },

  // Profile Image
  imageContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  imageUploader: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E5E7EB", // light gray
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  imagePlaceholder: {
    alignItems: "center",
  },
  imageText: {
    fontSize: 36,
    color: "#9CA3AF", // gray
    marginBottom: 4,
  },
  imageLabel: {
    fontSize: 14,
    color: "#9CA3AF",
  },

  // Inputs
  inputContainer: {
    marginBottom: 18,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151", // slightly softer than black
    marginBottom: 6,
  },
  input: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },

  // Buttons
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },
  saveButton: {
    flex: 0.48,
    alignItems: "center",
    backgroundColor: "#6C63FF", // violet primary
    paddingVertical: 14,
    borderRadius: 10,
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  backButton: {
    flex: 0.48,
    backgroundColor: "#fff",
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#6C63FF",
  },
  backButtonText: {
    color: "#6C63FF",
    fontSize: 16,
    fontWeight: "600",
  },
});
