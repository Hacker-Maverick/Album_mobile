import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Image } from "react-native";
import { useDispatch } from "react-redux";
import Toast from "react-native-toast-message";
import { useNavigation } from "@react-navigation/native";
import { setUser } from "../store/userSlice";
import { fetchUser } from "../utils/fetchUser";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import AsyncStorage from "@react-native-async-storage/async-storage";

WebBrowser.maybeCompleteAuthSession(); // Important for Expo Google login

const API_URL = process.env.API_BASE_URL;

export default function Signup() {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  // 🔹 Replace with your Google Client ID (from Google Cloud Console)
  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId:process.env.GOOGLE_IOS_ID,
    androidClientId:process.env.GOOGLE_ANDROID_ID,
    webClientId:process.env.GOOGLE_WEB_ID,
  });

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    phone: "",
    referalCode: "",
    plan: "Free",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const plans = [
    { name: "Free", label: "Free – 2GB Lifetime", price: 0 },
    { name: "Basic", label: "Basic – 25GB (6 months)", price: 399 },
    { name: "Standard", label: "Standard – 100GB (12 months)", price: 799 },
    { name: "Premium", label: "Premium – 250GB (24 months)", price: 1499 },
  ];

  const handleChange = (key, value) => setForm({ ...form, [key]: value });

  // ✅ Manual Signup
  const handleSignup = async () => {
    if (!form.username || !form.email || !form.password || !form.phone) {
      Toast.show({ type: "info", text1: "Please fill all required fields" });
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Signup failed");

      AsyncStorage.setItem("token", data.token);
      dispatch(setUser({ user: { email: data.email }, token: data.token }));
      Toast.show({ type: "success", text1: "Signup successful!" });

      navigation.navigate("Verify-Email", { plan: form.plan });
    } catch (err) {
      setError(err.message);
      Toast.show({ type: "error", text1: err.message });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle Google login response
  useEffect(() => {
    if (response?.type === "success") {
      const { authentication } = response;
      if (authentication?.accessToken) {
        handleGoogleSuccess(authentication.accessToken);
      }
    }
  }, [response]);

  // ✅ Google Signup Handler
  const handleGoogleSuccess = async (accessToken) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idToken: accessToken, // same key your backend expects
          referalCode: form.referalCode,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Google signup failed");

      dispatch(setUser({ user: { email: data.email }, token: data.token }));
      AsyncStorage.setItem("token", data.token);

      if (res.status === 200) {
        await fetchUser(navigation);
        Toast.show({ type: "success", text1: "Welcome back!" });
        navigation.navigate("Home");
      } else {
        Toast.show({ type: "success", text1: "Google signup successful!" });
        navigation.navigate("Complete-Profile", { plan: form.plan });
      }
    } catch (err) {
      Toast.show({ type: "error", text1: err.message || "Google signup failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#fdf6ee] mt-5">
      {/* Header */}
      <View className="flex-row justify-between items-center px-6 py-4 border-b border-[#eee0d1]">
        <Text className="text-xl font-bold text-[#5a3e2b]">PhotoVault</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate("Login")}
          className="px-4 py-2 bg-[#f6e2d5] rounded-md"
        >
          <Text className="text-[#c97f5b] font-medium">Login Instead</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingBottom: 80 }}
      >
        <View className="px-6 mt-8">
          <Text className="text-2xl font-semibold text-center text-[#4a3627] mb-6">
            Create your account
          </Text>

          {error ? (
            <Text className="text-red-500 text-center mb-3">{error}</Text>
          ) : null}

          {/* Form Inputs */}
          {["username", "email", "password", "phone", "referalCode"].map((key, idx) => (
            <TextInput
              key={idx}
              placeholder={
                key === "referalCode"
                  ? "Referral code (optional)"
                  : key === "phone"
                  ? "Phone number"
                  : key === "password"
                  ? "Password"
                  : key === "email"
                  ? "Email address"
                  : "Username"
              }
              placeholderTextColor="#b08b6f"
              secureTextEntry={key === "password"}
              keyboardType={
                key === "email" ? "email-address" : key === "phone" ? "phone-pad" : "default"
              }
              value={form[key]}
              onChangeText={(v) => handleChange(key, v)}
              className="border border-[#e2d5c7] rounded-md p-3 mb-4 text-[#4a3627]"
            />
          ))}

          {/* Plan Selection */}
          <Text className="text-sm font-semibold text-[#4a3627] mb-3">Choose a plan</Text>
          <View className="flex flex-wrap flex-row justify-between mb-6">
            {plans.map((p) => (
              <TouchableOpacity
                key={p.name}
                onPress={() => {setForm({ ...form, plan: p.name });}}
                className={`w-[48%] border rounded-lg px-3 py-3 mb-3 ${
                  form.plan === p.name
                    ? "border-[#e6b197] bg-[#f8ece1]"
                    : "border-[#e2d5c7] bg-[#fffaf5]"
                }`}
              >
                <Text className="font-semibold text-[#4a3627]">
                  {p.label.split("–")[0].trim()}
                </Text>
                <Text className="text-xs text-[#6e5542] opacity-80 mt-1">
                  {p.label.split("–")[1]?.trim() || ""}
                </Text>
                <Text className="font-semibold text-[#4a3627] text-sm mt-2">
                  ₹{p.price.toLocaleString()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Signup Button */}
          <TouchableOpacity
            onPress={handleSignup}
            disabled={loading}
            className={`w-full py-3 rounded-md ${
              loading ? "bg-[#e6b197]/70" : "bg-[#e6b197]"
            }`}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-semibold text-center">
                Sign Up - {form.plan}
              </Text>
            )}
          </TouchableOpacity>

          {/* OR Divider */}
          <View className="flex-row items-center my-6">
            <View className="flex-1 h-[1px] bg-[#e2d5c7]" />
            <Text className="px-3 text-gray-500 text-sm">Or continue with</Text>
            <View className="flex-1 h-[1px] bg-[#e2d5c7]" />
          </View>

          {/* Google Signup */}
          <TouchableOpacity
            disabled={!request || loading}
            onPress={() => promptAsync()}
            className="w-full py-3 rounded-md bg-white border border-[#e2d5c7] flex-row justify-center items-center"
          >
            <Image
              source={{
                uri: "https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg",
              }}
              style={{ width: 20, height: 20, marginRight: 8 }}
            />
            <Text className="text-[#5a3e2b] font-medium">Continue with Google</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
