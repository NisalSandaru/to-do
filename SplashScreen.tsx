import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  Animated,
  Dimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";

const { width, height } = Dimensions.get("window");

export default function SplashScreen() {
  const navigation = useNavigation<any>();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const bubble1 = useRef(new Animated.Value(0)).current;
  const bubble2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: true,
    }).start();

    // Bubble floating animations
    Animated.loop(
      Animated.sequence([
        Animated.timing(bubble1, {
          toValue: -20,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(bubble1, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(bubble2, {
          toValue: -15,
          duration: 2500,
          useNativeDriver: true,
        }),
        Animated.timing(bubble2, {
          toValue: 0,
          duration: 2500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    const checkLogin = async () => {
      const email = await AsyncStorage.getItem("userEmail");
      setTimeout(() => {
        if (email) {
          navigation.replace("Home");
        } else {
          navigation.replace("Signin");
        }
      }, 3000);
    };

    checkLogin();
  }, []);

  return (
    <View style={styles.container}>
      {/* Floating bubbles */}
      <Animated.View
        style={[
          styles.bubble,
          {
            backgroundColor: "#FFD93D",
            transform: [{ translateY: bubble1 }],
            left: width * 0.2,
            top: height * 0.25,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.bubble,
          {
            backgroundColor: "#6C63FF",
            transform: [{ translateY: bubble2 }],
            right: width * 0.2,
            top: height * 0.6,
          },
        ]}
      />

      {/* Logo + Text */}
      <Animated.View style={{ opacity: fadeAnim, alignItems: "center" }}>
        <Image source={require("./assets/todologo.png")} style={styles.logo} />
        <Text style={styles.appName}>My ToDo App</Text>
        <ActivityIndicator size="large" color="#fff" style={{ marginTop: 20 }} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff", // changed from #6C63FF to white
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
    resizeMode: "contain",
  },
  appName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#6C63FF", // changed from white to a visible color on white background
  },
  bubble: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    opacity: 0.3,
  },
});
