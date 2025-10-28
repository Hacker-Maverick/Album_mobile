import React, { useState, useEffect, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { useNavigation, useRoute } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { fetchUser } from "../utils/fetchUser";

const API_URL = process.env.API_BASE_URL;

export default function VerifyEmail() {
  const token = useSelector((state) => state.user.token);
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const route = useRoute();

  const planFromCTA = route.params?.plan || "Free";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const hasRun = useRef(false);

  // 🔁 Resend OTP
  const resendOtp = async () => {
    setResending(true);
    try {
      const res = await fetch(`${API_URL}/email/send`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (res.ok) {
        Toast.show({ type: "success", text1: data.message || "OTP sent again!" });
      } else {
        Toast.show({ type: "error", text1: data.message || "Failed to resend OTP" });
      }
    } catch (err) {
      Toast.show({ type: "error", text1: "Server error while resending OTP" });
    } finally {
      setResending(false);
    }
  };

  // ✅ Verify OTP
  const verifyOtp = async () => {
    if (!otp.trim()) {
      Toast.show({ type: "info", text1: "Please enter OTP first" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/email/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ otp }),
      });
      const data = await res.json();

      if (res.ok) {
        Toast.show({ type: "success", text1: "Email verified successfully!" });
        setTimeout(async () => {
          if (planFromCTA === "Free") {
            await fetchUser(navigation);
            navigation.navigate("Home");
          } else {
            navigation.navigate("Payment", { plan: planFromCTA });
          }
        }, 1200);
      } else {
        Toast.show({ type: "error", text1: data.error || "Invalid OTP" });
      }
    } catch (err) {
      Toast.show({ type: "error", text1: "Server error while verifying" });
    } finally {
      setLoading(false);
    }
  };

  // 🔁 Auto resend OTP once when user opens screen
  useEffect(() => {
    if (user?.email && !hasRun.current) {
      resendOtp();
      hasRun.current = true;
    }
  }, []);

  return (
    <View className="flex-1 bg-[#fdf6ee] items-center justify-center px-4">
      <View className="w-full max-w-md bg-[#fff5ec] border border-[#ead7c4] rounded-2xl shadow-md p-8">
        <Text className="text-2xl font-semibold text-[#4a3627] mb-2 text-center">
          Verify Your Email
        </Text>

        <Text className="text-sm text-[#6e5542] mb-6 text-center">
          We’ve sent a 6-digit verification code to your email:
          {"\n"}
          <Text className="font-medium text-[#4a3627]">{user?.email}</Text>
        </Text>

        <View className="mb-4">
          <TextInput
            className="w-full border border-[#e2d5c7] rounded-md p-3 text-center tracking-widest text-lg font-semibold text-[#4a3627] bg-[#fffaf5]"
            placeholder="Enter 6-digit OTP"
            placeholderTextColor="#b08b6f"
            keyboardType="numeric"
            maxLength={6}
            value={otp}
            onChangeText={(text) => setOtp(text.replace(/\D/g, ""))}
          />
        </View>

        <TouchableOpacity
          disabled={loading}
          onPress={verifyOtp}
          className={`w-full py-3 rounded-md ${
            loading ? "bg-[#e6b197]/70" : "bg-[#d78760]"
          }`}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-semibold text-center">
              Verify Email
            </Text>
          )}
        </TouchableOpacity>

        <View className="mt-5">
          <Text className="text-sm text-[#6e5542] text-center">
            Didn’t receive the code?{" "}
            <Text
              onPress={resendOtp}
              className={`${
                resending ? "opacity-60" : ""
              } text-[#c97f5b] font-medium underline`}
            >
              {resending ? "Sending..." : "Resend OTP"}
            </Text>
          </Text>
        </View>

        <Text className="text-xs text-[#9c826b] mt-6 text-center">
          Please check your spam folder if you don’t see the email.
        </Text>
      </View>
    </View>
  );
}
