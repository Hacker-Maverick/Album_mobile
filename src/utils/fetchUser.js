// src/utils/fetchUser.js
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setUser, logout } from "../store/userSlice";
import { store } from "../store/index";
import {API_BASE_URL} from '@env';

const API_URL = API_BASE_URL; // update this

export async function fetchUser(navigation) {
  try {
    const token = await AsyncStorage.getItem("token");
    if (!token) {
      navigation.replace("Login");
      return null;
    }

    const res = await fetch(`${API_URL}/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) return null;

    const data = await res.json();
    store.dispatch(setUser({ user: data, token }));

    return data;
  } catch (err) {
    console.error("Error fetching user:", err.message);
    await AsyncStorage.removeItem("token");
    store.dispatch(logout());
    console.log("Navigated to Login due to error.");
    navigation.replace("Login");
    return null;
  }
}
