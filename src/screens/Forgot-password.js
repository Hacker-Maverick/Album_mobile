import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import Toast from "react-native-toast-message";
import { useNavigation } from "@react-navigation/native";

const API_URL = process.env.API_BASE_URL;

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigation = useNavigation();

  // --- Step 1: Send OTP ---
  const handleSendOtp = async () => {
    if (!identifier.trim()) {
      Toast.show({ type: "error", text1: "Please enter email or phone number" });
      return;
    }
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/forgot-password/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();

      if (res.ok) {
        setMessage(data.message);
        setStep(2);
        Toast.show({ type: "success", text1: data.message || "OTP sent successfully!" });
      } else {
        Toast.show({ type: "error", text1: data.error || "Failed to send OTP" });
      }
    } catch (err) {
      console.error(err);
      Toast.show({ type: "error", text1: "Error sending OTP" });
    } finally {
      setLoading(false);
    }
  };

  // --- Step 2: Verify OTP ---
  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      Toast.show({ type: "error", text1: "Please enter OTP" });
      return;
    }
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/forgot-password/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, otp }),
      });
      const data = await res.json();

      if (res.ok && data.verified) {
        setMessage("OTP verified! You can now reset your password.");
        setStep(3);
        Toast.show({ type: "success", text1: "OTP verified successfully!" });
      } else {
        Toast.show({ type: "error", text1: data.error || "OTP verification failed" });
      }
    } catch (err) {
      console.error(err);
      Toast.show({ type: "error", text1: "Error verifying OTP" });
    } finally {
      setLoading(false);
    }
  };

  // --- Step 3: Reset Password ---
  const handleResetPassword = async () => {
    if (!newPassword.trim()) {
      Toast.show({ type: "error", text1: "Please enter a new password" });
      return;
    }
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/forgot-password/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, newPassword }),
      });
      const data = await res.json();

      if (res.ok) {
        setMessage(data.message);
        setStep(4);
        Toast.show({ type: "success", text1: data.message || "Password reset successfully!" });
      } else {
        Toast.show({ type: "error", text1: data.error || "Failed to reset password" });
      }
    } catch (err) {
      console.error(err);
      Toast.show({ type: "error", text1: "Error resetting password" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#fffaf7] items-center justify-center px-6">
      <View className="w-full max-w-md bg-white rounded-2xl shadow-md p-6">
        <Text className="text-2xl font-semibold mb-4 text-center text-[#5c3a21]">
          Forgot Password
        </Text>

        {message ? (
          <Text className="text-center text-sm text-green-700 bg-green-100 py-2 mb-4 rounded-md">
            {message}
          </Text>
        ) : null}

        {/* Step 1 */}
        {step === 1 && (
          <>
            <Text className="text-sm mb-2 text-[#5c3a21]">Email or Phone</Text>
            <TextInput
              className="w-full border border-[#d4bba4] rounded-lg p-2 mb-4 text-[#5c3a21]"
              placeholder="Enter registered email or phone"
              placeholderTextColor="#b08b6f"
              value={identifier}
              onChangeText={setIdentifier}
            />
            <TouchableOpacity
              disabled={loading}
              onPress={handleSendOtp}
              className="w-full bg-[#8b5e3c] rounded-lg py-2 items-center"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-medium">Send OTP</Text>
              )}
            </TouchableOpacity>
          </>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <>
            <Text className="text-sm mb-4 text-gray-600">
              OTP sent to your {identifier.includes("@") ? "email" : "mobile"}.
            </Text>
            <Text className="text-sm mb-2 text-[#5c3a21]">Enter OTP</Text>
            <TextInput
              className="w-full border border-[#d4bba4] rounded-lg p-2 mb-4 text-[#5c3a21]"
              placeholder="Enter 6-digit OTP"
              placeholderTextColor="#b08b6f"
              keyboardType="numeric"
              value={otp}
              onChangeText={setOtp}
            />
            <TouchableOpacity
              disabled={loading}
              onPress={handleVerifyOtp}
              className="w-full bg-[#8b5e3c] rounded-lg py-2 items-center"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-medium">Verify OTP</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={handleSendOtp}>
              <Text className="text-sm text-[#8b5e3c] mt-3 text-center underline">
                Resend OTP
              </Text>
            </TouchableOpacity>
          </>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <>
            <Text className="text-sm mb-2 text-[#5c3a21]">New Password</Text>
            <TextInput
              className="w-full border border-[#d4bba4] rounded-lg p-2 mb-4 text-[#5c3a21]"
              placeholder="Enter new password"
              placeholderTextColor="#b08b6f"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TouchableOpacity
              disabled={loading}
              onPress={handleResetPassword}
              className="w-full bg-[#8b5e3c] rounded-lg py-2 items-center"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-medium">Reset Password</Text>
              )}
            </TouchableOpacity>
          </>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <View className="items-center">
            <Text className="text-green-700 font-medium mb-4">
              Password reset successfully!
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text className="text-[#8b5e3c] font-medium underline">
                Back to login
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}
