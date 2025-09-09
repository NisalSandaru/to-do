import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState, useEffect, useRef, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
  TextInput,
  FlatList,
  Pressable,
  Modal,
  Alert,
  SafeAreaView,
  Keyboard,
  Animated,
  Image,
} from "react-native";
import {
  AlertNotificationRoot,
  Toast,
  ALERT_TYPE,
} from "react-native-alert-notification";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

const PUBLIC_URL = "https://f9fee68a9a86.ngrok-free.app";

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const [tasks, setTasks] = useState<
    { id: number; title: string; completed: boolean }[]
  >([]);
  const [search, setSearch] = useState("");
  const [newTask, setNewTask] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [editTaskId, setEditTaskId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [keyboardHeight] = useState(new Animated.Value(0));
  const flatListRef = useRef<FlatList>(null);

  

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [])
  );

  useEffect(() => {
    const checkUser = async () => {
      try {
        const userEmail = await AsyncStorage.getItem("userEmail");
        if (userEmail == null) {
          navigation.replace("Signin");
        }
      } catch (e) {
        console.log("AsyncStorage error", e);
      }
    };
    checkUser();
    loadTasks();

    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      Animated.timing(keyboardHeight, {
        toValue: e.endCoordinates.height,
        duration: 250,
        useNativeDriver: false,
      }).start();
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      Animated.timing(keyboardHeight, {
        toValue: 0,
        duration: 250,
        useNativeDriver: false,
      }).start();
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const loadTasks = async () => {
    const userEmail = await AsyncStorage.getItem("userEmail");
    if (!userEmail) {
      navigation.replace("Signin");
      return;
    }

    try {
      const response = await fetch(
        `${PUBLIC_URL}/ToDo/LoadTasks?userEmail=${encodeURIComponent(
          userEmail
        )}`
      );
      if (response.ok) {
        const json = await response.json();

        // Map backend keys to frontend keys
        const formattedTasks = json.tasksList.map((t: any) => ({
          id: t.id,
          title: t.task, // rename 'task' to 'title'
          completed: t.is_completed, // rename 'is_completed' to 'completed'
        }));

        setTasks(formattedTasks);
      } else {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: "Warning",
          textBody: "Failed to fetch Tasks!",
        });
      }
    } catch (e) {
      console.log("Fetch error", e);
    }
  };

  const addTask = async () => {
    if (newTask.trim() === "") {
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: "Warning",
        textBody: "Task cannot be empty!",
      });
      return;
    }

    try {
      const userEmail = await AsyncStorage.getItem("userEmail");
      if (userEmail == null) {
        navigation.replace("Signin");
      } else {
        const taskData = {
          userEmail: userEmail,
          task: newTask,
        };
        const response = await fetch(PUBLIC_URL + "/ToDo/AddTasks", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(taskData),
        });
        if (response.ok) {
          const json = await response.json();
          if (json.status) {
            Toast.show({
              type: ALERT_TYPE.SUCCESS,
              title: "Success",
              textBody: "Task added successfully!",
            });
            const id = Date.now().toString();
            loadTasks();
            setNewTask("");
          } else {
            Toast.show({
              type: ALERT_TYPE.DANGER,
              title: "Error",
              textBody: json.message,
            });
          }
        } else {
          console.log("Failed to add task");
        }
      }
    } catch (e) {
      console.log("AsyncStorage error", e);
    }

    // const id = Date.now().toString();
    // setTasks([...tasks, { id, title: newTask, completed: false }]);
    // setNewTask("");

    // Scroll to bottom
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const toggleComplete = async (id: number, currentStatus: boolean) => {
    try {
      const userEmail = await AsyncStorage.getItem("userEmail");
      if (!userEmail) {
        navigation.replace("Signin");
        return;
      }

      const response = await fetch(`${PUBLIC_URL}/ToDo/ToggleTask`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          completed: !currentStatus,
          userEmail,
        }),
      });

      if (response.ok) {
        const json = await response.json();
        if (json.status) {
          setTasks(
            tasks.map((t) =>
              t.id === id ? { ...t, completed: !currentStatus } : t
            )
          );
        } else {
          Toast.show({
            type: ALERT_TYPE.DANGER,
            title: "Error",
            textBody: json.message || "Failed to update task",
          });
        }
      } else {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: "Error",
          textBody: "Failed to connect to server!",
        });
      }
    } catch (e) {
      console.log("Toggle error", e);
    }
  };

  const deleteTask = async (id: number) => {
    Alert.alert("Delete Task", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const userEmail = await AsyncStorage.getItem("userEmail");
            if (!userEmail) {
              navigation.replace("Signin");
              return;
            }

            const response = await fetch(`${PUBLIC_URL}/ToDo/DeleteTask`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ userEmail, id }),
            });

            if (response.ok) {
              const json = await response.json();
              if (json.status) {
                Toast.show({
                  type: ALERT_TYPE.SUCCESS,
                  title: "Success",
                  textBody: "Task deleted successfully!",
                });
                loadTasks();
              } else {
                Toast.show({
                  type: ALERT_TYPE.DANGER,
                  title: "Error",
                  textBody: json.message,
                });
              }
            } else {
              Toast.show({
                type: ALERT_TYPE.DANGER,
                title: "Error",
                textBody: "Failed to delete task!",
              });
            }
          } catch (e) {
            console.log("Delete error", e);
          }
        },
      },
    ]);
  };

  const openEditModal = (id: number, title: string) => {
    setEditTaskId(id);
    setEditText(title);
    setModalVisible(true);
  };

  const saveEdit = async () => {
    if (editText.trim() === "" || editTaskId === null) {
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: "Warning",
        textBody: "Task cannot be empty!",
      });
      return;
    }

    try {
      const userEmail = await AsyncStorage.getItem("userEmail");
      if (!userEmail) {
        navigation.replace("Signin");
        return;
      }

      const editData = {
        id: editTaskId,
        task: editText,
        userEmail: userEmail,
      };

      const response = await fetch(`${PUBLIC_URL}/ToDo/EditTask`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editData),
      });

      if (response.ok) {
        const json = await response.json();
        if (json.status) {
          Toast.show({
            type: ALERT_TYPE.SUCCESS,
            title: "Success",
            textBody: "Task updated successfully!",
          });
          setModalVisible(false);
          setEditText("");
          setEditTaskId(null);
          loadTasks(); // reload tasks from backend
        } else {
          Toast.show({
            type: ALERT_TYPE.DANGER,
            title: "Error",
            textBody: json.message || "Failed to update task",
          });
        }
      } else {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: "Error",
          textBody: "Failed to update task..",
        });
      }
    } catch (e) {
      console.log("Edit task error", e);
    }
  };

  const filteredTasks = tasks.filter(
    (task) =>
      task.title && task.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AlertNotificationRoot>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
        >
          <View style={styles.container}>
            <View style={styles.header}>
              <Image
                            style={styles.logo}
                            source={require("./assets/todologo.png")}
                          />
              <Text style={styles.title}>My Tasks</Text>
              <Pressable
                style={styles.settingsBtn}
                onPress={() => navigation.navigate("Settings")}
              >
                <Ionicons name="settings-sharp" size={28} color="#6C63FF" />
              </Pressable>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <TextInput
                placeholder="Search tasks..."
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
              />
            </View>

            {/* Task List */}
            <FlatList
              ref={flatListRef}
              data={filteredTasks}
              keyExtractor={(item) => item.id}
              style={{ flex: 1, width: "100%" }}
              contentContainerStyle={{ paddingBottom: 100 }}
              renderItem={({ item }) => (
                <View style={styles.taskCard}>
                  <Pressable
                    style={styles.taskRow}
                    onPress={() => toggleComplete(item.id, item.completed)}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        item.completed && styles.checked,
                      ]}
                    >
                      {item.completed && (
                        <Text style={styles.checkMark}>✓</Text>
                      )}
                    </View>
                    <Text
                      style={[
                        styles.taskText,
                        {
                          textDecorationLine: item.completed
                            ? "line-through"
                            : "none",
                        },
                      ]}
                    >
                      {item.title}
                    </Text>
                  </Pressable>

                  <View style={styles.taskButtons}>
                    <Pressable
                      style={styles.editBtn}
                      onPress={() => openEditModal(item.id, item.title)}
                    >
                      <Text style={styles.editBtnText}>Edit</Text>
                    </Pressable>
                    <Pressable
                      style={styles.deleteBtn}
                      onPress={() => deleteTask(item.id)}
                    >
                      <Text style={styles.deleteBtnText}>Delete</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            />

            {/* WhatsApp-style Bottom Input */}
            <Animated.View
              style={[
                styles.addTaskContainer,
                { marginBottom: keyboardHeight },
              ]}
            >
              <TextInput
                placeholder="New task..."
                placeholderTextColor="#999"
                style={styles.addTaskInput}
                value={newTask}
                onChangeText={setNewTask}
                multiline
              />
              <Pressable style={styles.addBtn} onPress={addTask}>
                <Text style={styles.addBtnText}>+</Text>
              </Pressable>
            </Animated.View>

            {/* Edit Modal */}
            <Modal
              animationType="fade"
              transparent
              visible={modalVisible}
              onRequestClose={() => setModalVisible(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContainer}>
                  <Text style={styles.modalTitle}>Edit Task</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={editText}
                    onChangeText={setEditText}
                  />
                  <View style={styles.modalBtns}>
                    <Pressable style={styles.modalBtnSave} onPress={saveEdit}>
                      <Text style={styles.modalBtnText}>Save</Text>
                    </Pressable>
                    <Pressable
                      style={styles.modalBtnCancel}
                      onPress={() => setModalVisible(false)}
                    >
                      <Text style={styles.modalBtnText}>Cancel</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </Modal>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      <StatusBar style="auto" />
    </AlertNotificationRoot>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 50,
    height: 50,
    resizeMode: "contain",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingTop: 20,
  },
  settingsBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#f0f0ff",
  },

  taskRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#6C63FF",
    alignItems: "center",
    justifyContent: "center",
  },
  checked: {
    backgroundColor: "#6C63FF",
  },
  checkMark: { color: "#fff", fontWeight: "bold" },

  container: { flex: 1, padding: 20, backgroundColor: "#f4f6f9" },
  title: {
    marginTop: 15,
    fontSize: 28,
    fontWeight: "bold",
    color: "#6C63FF",
    marginBottom: 20,
    textAlign: "center",
  },
  searchContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 20,
    shadowColor: "rgba(108, 99, 255, 0.2)",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 5,
  },
  searchInput: { fontSize: 16, color: "#2C3E50" },
  taskCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "rgba(108, 99, 255, 0.15)",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  taskText: { fontSize: 16, color: "#2C3E50", marginBottom: 10 },
  taskButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  editBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#6C63FF",
    borderRadius: 8,
  },
  editBtnText: { color: "#fff", fontWeight: "bold" },
  deleteBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#FF6C63",
    borderRadius: 8,
  },
  deleteBtnText: { color: "#fff", fontWeight: "bold" },
  addTaskContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    backgroundColor: "#f4f6f9",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  addTaskInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === "ios" ? 10 : 5,
    fontSize: 16,
    maxHeight: 100,
    height: 40,
  },
  addBtn: {
    marginLeft: 10,
    backgroundColor: "#6C63FF",
    borderRadius: 25,
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#6C63FF",
    marginBottom: 15,
  },
  modalInput: {
    fontSize: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  modalBtns: { flexDirection: "row", justifyContent: "space-between" },
  modalBtnSave: {
    flex: 0.48,
    backgroundColor: "#6C63FF",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  modalBtnCancel: {
    flex: 0.48,
    backgroundColor: "#FF6C63",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  modalBtnText: { color: "#fff", fontWeight: "bold" },
});
