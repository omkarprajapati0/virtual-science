import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Platform, Pressable, SafeAreaView, StatusBar as NativeStatusBar, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";

const publicWebsiteUrl = "https://omkarprajapati0.github.io/virtual-science/";
const websiteUrl = process.env.EXPO_PUBLIC_WEB_APP_URL || publicWebsiteUrl;

function LoadingScreen() {
  return <View style={styles.centered}><View style={styles.mark}><Text style={styles.markText}>V</Text></View><Text style={styles.title}>Virtual Science Lab</Text><ActivityIndicator color="#173f35" size="large" /><Text style={styles.message}>Preparing your laboratory…</Text></View>;
}

function ErrorScreen({ onRetry }) {
  return <View style={styles.centered}><Text style={styles.errorCode}>CONNECTION ERROR</Text><Text style={styles.title}>The laboratory could not open.</Text><Text style={styles.message}>Check your internet connection, then try again.</Text><Pressable onPress={onRetry} style={styles.button}><Text style={styles.buttonText}>Try again</Text></Pressable><Text selectable style={styles.url}>{websiteUrl}</Text></View>;
}

function NativeWebsite() {
  const webView = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!canGoBack) return false;
      webView.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  if (failed) return <ErrorScreen onRetry={() => { setFailed(false); setReloadKey((value) => value + 1); }} />;

  return <WebView key={reloadKey} ref={webView} source={{ uri: websiteUrl }} style={styles.webView} startInLoadingState renderLoading={() => <LoadingScreen />} onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)} onError={() => setFailed(true)} onHttpError={({ nativeEvent }) => { if (nativeEvent.statusCode >= 400) setFailed(true); }} javaScriptEnabled domStorageEnabled allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false} setSupportMultipleWindows={false} mixedContentMode="compatibility" />;
}

export default function App() {
  return <SafeAreaView style={styles.app}><StatusBar style="light" backgroundColor="#171816" translucent={false} /><NativeWebsite /></SafeAreaView>;
}

const styles = StyleSheet.create({
  app: { flex: 1, paddingTop: Platform.OS === "android" ? (NativeStatusBar.currentHeight || 24) + 10 : 0, backgroundColor: "#171816" }, webView: { flex: 1, backgroundColor: "#f8faf5" },
  centered: { ...StyleSheet.absoluteFillObject, paddingHorizontal: 30, alignItems: "center", justifyContent: "center", backgroundColor: "#f8faf5" },
  mark: { width: 62, height: 68, marginBottom: 20, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: "#173f35" },
  markText: { color: "#cae59a", fontSize: 42, fontFamily: "serif", fontWeight: "800" },
  errorCode: { marginBottom: 12, color: "#97601f", fontSize: 11, fontWeight: "900", letterSpacing: 1.5 },
  title: { marginBottom: 20, color: "#173f35", fontSize: 26, fontWeight: "900", textAlign: "center" },
  message: { maxWidth: 360, marginTop: 15, color: "#64746c", fontSize: 14, lineHeight: 21, textAlign: "center" },
  button: { minWidth: 150, marginTop: 24, paddingHorizontal: 22, paddingVertical: 14, borderRadius: 12, backgroundColor: "#173f35" },
  buttonText: { color: "white", fontWeight: "800", textAlign: "center" }, url: { marginTop: 18, color: "#7d8c84", fontSize: 11 },
});
