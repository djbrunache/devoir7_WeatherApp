import React from "react";
import { SafeAreaView, StatusBar } from "react-native";
import WeatherApp from "../Daril_Brunache_dev7/WeatherApp";

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#6b46c1" }}>
      <StatusBar barStyle="light-content" />
      <WeatherApp />
    </SafeAreaView>
  );
}
