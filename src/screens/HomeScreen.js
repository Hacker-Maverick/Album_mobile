import React from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }) {
  return (
    <View className="flex-1 items-center justify-center bg-gray-100">
      <Text className="text-2xl font-bold mb-4">Welcome to Album App 📸</Text>
      <Pressable
        onPress={async () => await AsyncStorage.clear()}
        className="bg-black px-6 py-3 rounded-2xl"
      >
        <Text className="text-white font-semibold">Go to Upload</Text>
      </Pressable>
    </View>
  );
}
