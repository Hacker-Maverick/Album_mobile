import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import HomeScreen from '../screens/HomeScreen';
import UploadScreen from '../screens/UploadScreen';
import LoadingScreen from '../screens/LoadingScreen';
import LoginScreen from '../screens/Login';
import ForgotPasswordScreen from '../screens/Forgot-password';
import SignupScreen from '../screens/Signup';
import VerifyEmailScreen from '../screens/verifymail';
import Payment from '../screens/Payment';
import CompleteProfile from '../screens/CompleteProfile';


const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Loading">
        <Stack.Screen name="Loading" component={LoadingScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Upload" component={UploadScreen} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Forgot-password" component={ForgotPasswordScreen} options={{ title: 'Forgot Password' , headerShown: false }} />
        <Stack.Screen name="Signup" component={SignupScreen} options={{ title: 'Sign Up' , headerShown: false}} />
        <Stack.Screen name="Verify-Email" component={VerifyEmailScreen} options={{ title: 'Verify Email' , headerShown: false}} />
        <Stack.Screen name="Payment" component={Payment} options={{ title: 'Payment' ,headerShown: false}} />
        <Stack.Screen name="Complete-Profile" component={CompleteProfile} options={{ title: 'Complete Profile' ,headerShown: false}} />
      </Stack.Navigator>
      <Toast />
    </NavigationContainer>
  );
}
