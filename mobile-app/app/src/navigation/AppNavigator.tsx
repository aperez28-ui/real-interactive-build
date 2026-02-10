import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { LoginScreen } from "../screens/LoginScreen";
import { SignUpScreen } from "../screens/SignUpScreen";
import { TaskListScreen } from "../screens/TaskListScreen";
import { AddTaskScreen } from "../screens/AddTaskScreen";
import { SchedulerScreen } from "../screens/SchedulerScreen";
import { AIStudyToolsScreen } from "../screens/AIStudyToolsScreen";
import { ProgressScreen } from "../screens/ProgressScreen";
import { useAuth } from "../store/auth";
import { LegalScreen } from "../screens/LegalScreen";
import { ChatbotScreen } from "../screens/ChatbotScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { TimerScreen } from "../screens/TimerScreen";

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  AddTask: undefined;
  Legal: undefined;
  Onboarding: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
};

export type MainTabParamList = {
  Tasks: undefined;
  Scheduler: undefined;
  Tools: undefined;
  Tutor: undefined;
  Timer: undefined;
  Progress: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainTabs = createBottomTabNavigator<MainTabParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="SignUp" component={SignUpScreen} />
    </AuthStack.Navigator>
  );
}

function MainTabNavigator() {
  return (
    <MainTabs.Navigator screenOptions={{ headerShown: false }}>
      <MainTabs.Screen name="Tasks" component={TaskListScreen} />
      <MainTabs.Screen name="Scheduler" component={SchedulerScreen} />
      <MainTabs.Screen name="Tools" component={AIStudyToolsScreen} />
      <MainTabs.Screen name="Tutor" component={ChatbotScreen} />
      <MainTabs.Screen name="Timer" component={TimerScreen} />
      <MainTabs.Screen name="Progress" component={ProgressScreen} />
    </MainTabs.Navigator>
  );
}

export function AppNavigator() {
  const { user, onboardingComplete } = useAuth();
  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          onboardingComplete ? (
            <RootStack.Screen name="Main" component={MainTabNavigator} />
          ) : (
            <RootStack.Screen name="Onboarding" component={OnboardingScreen} />
          )
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
        <RootStack.Screen name="AddTask" component={AddTaskScreen} />
        <RootStack.Screen name="Legal" component={LegalScreen} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
