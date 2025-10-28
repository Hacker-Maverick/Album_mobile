import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import Toast from "react-native-toast-message";
import { useDispatch } from "react-redux";
import { setUser } from "../store/userSlice";
import { fetchUser } from "../utils/fetchUser";
import { GOOGLE_WEB_ID, GOOGLE_ANDROID_ID, GOOGLE_IOS_ID, API_BASE_URL } from "@env";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

// const redirectUri = `https://auth.expo.io/@sauravsagar/albumify`;

  // ✅ Google OAuth request
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: GOOGLE_WEB_ID,
    androidClientId: GOOGLE_ANDROID_ID,
    iosClientId: GOOGLE_IOS_ID,
    // redirectUri
  });

  // ✅ Google sign-in response handler
  useEffect(() => {
    const handleGoogleLogin = async () => {
      if (response?.type === "success") {
        setLoading(true);
        try {
          const { authentication } = response;

          // Send token to backend
          const res = await fetch(`${API_BASE_URL}/auth/google`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken: authentication.idToken }),
          });

          const data = await res.json();
          if (!res.ok) throw new Error(data.message || "Google login failed");

          // Save token & update Redux
          await AsyncStorage.setItem("token", data.token);
          dispatch(setUser({ user: { email: data.email }, token: data.token }));

          await fetchUser(navigation);
          Toast.show({ type: "success", text1: "Signed in successfully!" });
          navigation.replace("Home");
        } catch (err) {
          Toast.show({ type: "error", text1: "Google Login Error", text2: err.message });
        } finally {
          setLoading(false);
        }
      }
    };
    handleGoogleLogin();
  }, [response]);

  // ✅ Email/password login
  const handleLogin = async () => {
    if (!form.email || !form.password) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");

      await AsyncStorage.setItem("token", data.token);
      dispatch(setUser({ user: { email: data.email }, token: data.token }));
      const verified = await fetchUser(navigation);
      Toast.show({ type: "success", text1: "Welcome back!" });
      if (verified) navigation.replace("Home");
      else navigation.replace("Verify-Email");
    } catch (err) {
      console.log("Login error:", err);
      Toast.show({ type: "error", text1: "Login Error", text2: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-[#fff6ed]"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
        <View className="items-center justify-center px-8">
          {/* Logo */}
          <Image
            source={require("../../assets/logo.png")}
            className="w-14 h-14 mb-4"
            resizeMode="contain"
          />
          {/* Title */}
          <Text className="text-3xl font-bold text-[#2b1c11] mb-10">Albumify</Text>

          {/* Email */}
          <View className="w-full mb-4">
            <Text className="text-sm text-[#5a3e2b] mb-1">Email</Text>
            <TextInput
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.email}
              onChangeText={(text) => setForm({ ...form, email: text })}
              className="w-full bg-white p-4 rounded-xl border border-gray-300 text-[#2b1c11]"
            />
          </View>

          {/* Password */}
          <View className="w-full mb-2">
            <Text className="text-sm text-[#5a3e2b] mb-1">Password</Text>
            <TextInput
              placeholder="••••••••"
              secureTextEntry
              value={form.password}
              onChangeText={(text) => setForm({ ...form, password: text })}
              className="w-full bg-white p-4 rounded-xl border border-gray-300 text-[#2b1c11]"
            />
          </View>

          {/* Forgot password */}
          <TouchableOpacity
            onPress={() => {navigation.navigate("Forgot-password") }}
            className="w-full mb-6"
          >
            <Text className="text-right text-[#b27d48] text-sm">Forgot password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            disabled={loading}
            onPress={handleLogin}
            className="w-full bg-[#f09247] py-3 rounded-xl mb-2"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-center text-white font-semibold text-lg">Login</Text>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View className="flex-row items-center my-4 w-full">
            <View className="flex-1 h-[1px] bg-gray-300" />
            <Text className="mx-3 text-gray-500 text-sm">OR</Text>
            <View className="flex-1 h-[1px] bg-gray-300" />
          </View>

          {/* Google Login Button */}
          <TouchableOpacity
            disabled={!request || loading}
            onPress={() => promptAsync()}
            className="flex-row items-center justify-center border border-gray-300 rounded-xl py-3 w-full bg-white"
          >
            <Image
              source={{
                uri: "https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg",
              }}
              style={{ width: 20, height: 20, marginRight: 10 }}
            />
            <Text className="text-gray-700 font-medium text-base">
              Sign in with Google
            </Text>
          </TouchableOpacity>

          {/* Sign up link */}
          <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
            <Text className="mt-8 text-gray-600 text-sm">
              Don’t have an account?{" "}
              <Text className="text-[#b27d48] font-semibold">Sign up</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
