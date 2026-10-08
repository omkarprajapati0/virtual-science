import { StatusBar } from "expo-status-bar";
import { createElement } from "react";
import { SafeAreaView, StyleSheet } from "react-native";

const websiteUrl =
  process.env.EXPO_PUBLIC_WEB_APP_URL || "https://labverse-y1tf.onrender.com/";

export default function App() {
  return (
    <SafeAreaView style={styles.app}>
      <StatusBar style="dark" />
      {createElement("iframe", {
        src: websiteUrl,
        title: "LabVerse",
        style: { border: 0, width: "100%", height: "100%" },
      })}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: "#f8faf5" },
});
