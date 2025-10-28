// src/screens/LoadingScreen.jsx
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  Animated,
  Easing,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { useDispatch } from "react-redux";
import { setUser, logout } from "../store/userSlice";
import { fetchUser } from "../utils/fetchUser";
import Toast from "react-native-toast-message";
import logo from "../../assets/logo.png";

export default function LoadingScreen() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Animate progress bar smoothly
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 2000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();
  }, []);

  // Core logic: check token and load user
  useEffect(() => {
    const initApp = async () => {
      try {
        const token = await AsyncStorage.getItem("token");

        if (!token) {
          console.log("No token found → navigating to Login");
          navigation.replace("Login");
          return;
        }

        // temporarily set token
        dispatch(setUser({ user: null, token }));

        // fetch user
        const user = await fetchUser(navigation);
        if (user) {
            Toast.show({
            type: "success",
            text1: `Welcome back, ${user.username}!`,
          });
          navigation.replace("Home");
        } else {
          navigation.replace("Login");
        }
      } catch (err) {
        console.error("Error initializing app:", err);
        Toast.show({
          type: "error",
          text1: "An error occurred. Please log in again.",
        });
        await AsyncStorage.removeItem("token");
        dispatch(logout());
        navigation.replace("Login");
      }
    };

    // give short visual delay for UX
    const timer = setTimeout(initApp, 2200);
    return () => clearTimeout(timer);
  }, []);

  // Animated width for progress bar
  const widthInterpolated = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View className="flex-1 bg-[#fff8f3] items-center justify-center">
      <StatusBar backgroundColor="#fff8f3" barStyle="dark-content" />

      {/* Logo and Title */}
      <View className="items-center mb-8">
        <Image
          source={logo} // your app icon/logo
          style={{ width: 60, height: 60, resizeMode: "contain"}}
        />
        <Text className="text-3xl font-bold text-neutral-800 mt-3">
          Albumify
        </Text>
      </View>

      {/* Progress Bar */}
      <View className="w-3/4 h-2 bg-gray-200 rounded-full overflow-hidden">
        <Animated.View
          style={{
            height: "100%",
            backgroundColor: "#e67e22",
            width: widthInterpolated,
            borderRadius: 10,
          }}
        />
      </View>

      {/* Subtext */}
      <Text className="text-gray-500 mt-3 text-sm">
        Loading your memories...
      </Text>
    </View>
  );
}
