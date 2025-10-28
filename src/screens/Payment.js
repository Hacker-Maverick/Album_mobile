import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import Toast from "react-native-toast-message";
import RazorpayCheckout from "react-native-razorpay";
import { fetchUser } from "../utils/fetchUser";
import { useNavigation, useRoute } from "@react-navigation/native";

const API_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

export default function Payment() {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const route = useRoute();
  const token = useSelector((state) => state.user.token);
  const plan = route.params?.plan || "Free";
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If plan is Free, skip payment
    (async () => {
      await fetchUser(navigation);
      if (plan.toLowerCase() === "free") {
        Toast.show({ type: "info", text1: "Free plan activated!" });
        navigation.replace("Home");
      }
    })();
  }, []);

  const handlePayment = async () => {
    setLoading(true);

    try {
      // 1️⃣ Create order on backend
      const res = await fetch(`${API_URL}/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan }),
      });

      if (!res.ok) throw new Error("Failed to create order");
      const data = await res.json();

      // 2️⃣ Open Razorpay checkout
      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: "PhotoVault",
        description: `${plan} Subscription`,
        order_id: data.orderId,
        prefill: { email: "" },
        theme: { color: "#e6b197" },
      };

      RazorpayCheckout.open(options)
        .then(async (response) => {
          try {
            // 3️⃣ Verify payment on backend
            const verifyRes = await fetch(`${API_URL}/verify`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok)
              throw new Error(verifyData.message || "Payment verification failed");

            Toast.show({
              type: "success",
              text1: "✅ Payment successful! Plan activated.",
            });

            await fetchUser(navigation);
            navigation.replace("Home");
          } catch (err) {
            Toast.show({ type: "error", text1: err.message });
          }
        })
        .catch(() => {
          Toast.show({ type: "info", text1: "Payment cancelled" });
        });
    } catch (err) {
      Toast.show({ type: "error", text1: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#fdf6ee] items-center justify-center px-4">
      <View className="w-full max-w-md bg-white rounded-2xl border border-[#ead7c4] p-8">
        <Text className="text-2xl font-semibold text-[#4a3627] mb-4 text-center">
          Complete Payment
        </Text>

        <Text className="text-base text-[#4a3627] text-center mb-6">
          You selected the <Text className="font-bold">{plan}</Text> plan.
        </Text>

        <TouchableOpacity
          onPress={handlePayment}
          disabled={loading}
          className={`w-full py-3 rounded-md ${
            loading ? "bg-[#e6b197]/70" : "bg-[#d78760]"
          }`}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-semibold text-center">
              Pay & Activate {plan} Plan
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
