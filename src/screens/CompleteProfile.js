import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import Toast from "react-native-toast-message";
import { useNavigation, useRoute } from "@react-navigation/native";
import { fetchUser } from "../utils/fetchUser";

const API_URL = process.env.API_BASE_URL;

export default function CompleteProfile() {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const route = useRoute();

  const token = useSelector((state) => state.user.token);

  const planFromCTA =
    typeof route.params?.plan === "object"
      ? route.params.plan.name
      : route.params?.plan || "Free";

  const [form, setForm] = useState({
    username: "",
    password: "",
    plan: planFromCTA || "Free",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Available plans
  const plans = [
    { name: "Free", label: "Free – 2GB Lifetime", price: 0 },
    { name: "Basic", label: "Basic – 25GB (6 months)", price: 399 },
    { name: "Standard", label: "Standard – 100GB (12 months)", price: 799 },
    { name: "Premium", label: "Premium – 250GB (24 months)", price: 1499 },
  ];

  const handleChange = (key, value) => setForm({ ...form, [key]: value });

  // ✅ Submit handler
  const handleSubmit = async () => {
    if (!form.username || !form.password) {
      Toast.show({ type: "info", text1: "Please fill in all fields" });
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/complete-profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username: form.username,
          password: form.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to complete profile");

      if (form.plan === "Free") {
        await fetchUser();
        Toast.show({ type: "success", text1: "Profile completed successfully!" });
        navigation.replace("Home");
      } else {
        Toast.show({ type: "info", text1: "Redirecting to payment..." });
        navigation.navigate("Payment", { plan: form.plan });
      }
    } catch (err) {
      Toast.show({ type: "error", text1: err.message });
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingBottom: 60 }}
      className="bg-[#fdf6ee]"
    >
      <View className="w-full max-w-md self-center bg-white border border-[#ead7c4] rounded-2xl p-8 mt-6">
        <Text className="text-2xl font-semibold text-[#4a3627] text-center mb-4">
          Complete Your Profile
        </Text>

        {/* Username */}
        <TextInput
          placeholder="Username"
          placeholderTextColor="#b08b6f"
          value={form.username}
          onChangeText={(v) => handleChange("username", v)}
          className="border border-[#e2d5c7] rounded-md p-3 mb-4 text-[#4a3627]"
        />

        {/* Password */}
        <TextInput
          placeholder="Password"
          placeholderTextColor="#b08b6f"
          value={form.password}
          secureTextEntry
          onChangeText={(v) => handleChange("password", v)}
          className="border border-[#e2d5c7] rounded-md p-3 mb-6 text-[#4a3627]"
        />

        {/* Plan selection */}
        <Text className="text-sm font-semibold text-[#4a3627] mb-3">
          Choose a plan
        </Text>
        <View className="flex-row flex-wrap justify-between mb-6">
          {plans.map((p) => {
            const selected = form.plan === p.name;
            return (
              <TouchableOpacity
                key={p.name}
                onPress={() => setForm({ ...form, plan: p.name })}
                className={`w-[48%] border rounded-lg px-3 py-3 mb-3 ${
                  selected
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
                {selected && (
                  <Text className="absolute top-2 right-2 text-[#e6b197] font-bold text-lg">
                    ✓
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Submit button */}
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={loading}
          className={`w-full py-3 rounded-md ${
            loading ? "bg-[#e6b197]/70" : "bg-[#d78760]"
          }`}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-semibold text-center">
              Complete Profile ({form.plan} Plan)
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
