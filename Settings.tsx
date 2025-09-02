import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
  AlertNotificationRoot,
  Toast,
  ALERT_TYPE,
} from "react-native-alert-notification";

const PUBLIC_URL = "https://66f9974793af.ngrok-free.app";

// Task type
type TaskType = {
  id: number;
  title: string;
  completed: boolean;
};

export default function Settings() {
  const navigation = useNavigation<any>();
  const [completedCount, setCompletedCount] = useState<number>(0);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [userEmail, setUserEmail] = useState<string>("");
  const [tasks, setTasks] = useState<TaskType[]>([]);

  useEffect(() => {
    const loadTasksSummary = async () => {
      const email = await AsyncStorage.getItem("userEmail");
      if (!email) {
        navigation.replace("Signin");
        return;
      }
      setUserEmail(email);
      try {
        const response = await fetch(
          `${PUBLIC_URL}/ToDo/LoadTasks?userEmail=${encodeURIComponent(email)}`
        );

        if (response.ok) {
          const json = await response.json();

          const tasks: TaskType[] = Array.isArray(json.tasksList)
            ? json.tasksList.map((t: any) => ({
                id: t.id,
                title: t.task,
                completed: t.is_completed,
              }))
            : [];

          const completed = tasks.filter((t) => t.completed).length;
          const pending = tasks.length - completed;

          setTasks(tasks);
          setCompletedCount(completed);
          setPendingCount(pending);
        } else {
          console.log("Failed to fetch tasks summary");
        }
      } catch (e) {
        console.log("Error loading tasks summary:", e);
      }
    };

    loadTasksSummary();
  }, []);

  const updateCounts = (tasksData: TaskType[]) => {
    const completed = tasksData.filter((t) => t.completed).length;
    const pending = tasksData.length - completed;
    setCompletedCount(completed);
    setPendingCount(pending);
  };

  const clearCompletedTasks = () => {
    Alert.alert(
      "Clear Completed Tasks",
      "Are you sure you want to delete all completed tasks?",
      [
        { text: "Cancel" },
        {
          text: "Yes, Clear",
          style: "destructive",
          onPress: async () => {
            const email = await AsyncStorage.getItem("userEmail");
            if (!email) return;

            try {
              const response = await fetch(
                `${PUBLIC_URL}/ToDo/ClearCompletedTasks`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ userEmail: email }),
                }
              );

              if (response.ok) {
                const json = await response.json();
                if (json.status) {
                  const remainingTasks = tasks.filter((t) => !t.completed);
                  setTasks(remainingTasks);
                  updateCounts(remainingTasks);

                  Toast.show({
                    type: ALERT_TYPE.SUCCESS,
                    title: "Success",
                    textBody: json.message || "Completed tasks cleared!",
                  });
                } else {
                  Toast.show({
                    type: ALERT_TYPE.DANGER,
                    title: "Error",
                    textBody: json.message || "Failed to clear tasks",
                  });
                }
              } else {
                Toast.show({
                  type: ALERT_TYPE.DANGER,
                  title: "Error",
                  textBody: "Server error while clearing tasks",
                });
              }
            } catch (e) {
              console.log("Error clearing tasks:", e);
              Toast.show({
                type: ALERT_TYPE.DANGER,
                title: "Error",
                textBody: "Network or server error",
              });
            }
          },
        },
      ]
    );
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem("userEmail");
    navigation.replace("Signin");
  };

  return (
    <AlertNotificationRoot>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          {/* Profile Section */}
          <View style={styles.profileCard}>
            <Text style={styles.header}>Settings</Text>
            <Ionicons name="person-circle-outline" size={60} color="#6C63FF" />
            <Text style={styles.profileEmail}>{userEmail}</Text>
          </View>

          {/* Clear Completed Tasks Button */}
          <Pressable style={styles.clearBtn} onPress={clearCompletedTasks}>
            <Ionicons name="trash-outline" size={24} color="#fff" />
            <Text style={styles.clearBtnText}>Clear Completed Tasks</Text>
          </Pressable>

          <View style={styles.card}>
            <Ionicons name="checkmark-done-circle" size={48} color="#6C63FF" />
            <Text style={styles.cardTitle}>Completed Tasks</Text>
            <Text style={styles.cardNumber}>{completedCount}</Text>
          </View>

          <View style={styles.card}>
            <Ionicons name="time-outline" size={48} color="#FF6C63" />
            <Text style={styles.cardTitle}>Pending Tasks</Text>
            <Text style={styles.cardNumber}>{pendingCount}</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryText}>
              Total Tasks: {completedCount + pendingCount}
            </Text>
          </View>

          {/* Logout Button */}
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#fff" />
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </AlertNotificationRoot>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f6f9" },
  header: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#6C63FF",
    marginBottom: 20,
    textAlign: "center",
  },
  profileCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    marginBottom: 25,
    shadowColor: "rgba(108, 99, 255, 0.15)",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 5,
  },
  profileEmail: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: "600",
    color: "#2C3E50",
  },
  clearBtn: {
    flexDirection: "row",
    backgroundColor: "#FF6C63",
    paddingVertical: 15,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
    shadowColor: "rgba(0,0,0,0.1)",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 5,
    elevation: 3,
  },
  clearBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    alignItems: "center",
    shadowColor: "rgba(108, 99, 255, 0.15)",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 10,
    color: "#2C3E50",
  },
  cardNumber: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 5,
    color: "#6C63FF",
  },
  summaryCard: {
    backgroundColor: "#6C63FF",
    borderRadius: 20,
    padding: 20,
    marginVertical: 20,
    alignItems: "center",
  },
  summaryText: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  logoutBtn: {
    flexDirection: "row",
    backgroundColor: "#D94343",
    paddingVertical: 15,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginBottom: 40,
    shadowColor: "rgba(0,0,0,0.1)",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 5,
    elevation: 3,
  },
  logoutText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
