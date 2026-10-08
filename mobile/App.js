import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, Linking, BackHandler, Platform, Pressable, SafeAreaView, StatusBar as NativeStatusBar, StyleSheet, Text, View, useColorScheme } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { WebView } from "react-native-webview";

const publicWebsiteUrl = "https://labverse-y1tf.onrender.com/";
const websiteUrl = process.env.EXPO_PUBLIC_WEB_APP_URL || publicWebsiteUrl;
const appUrl = `${websiteUrl.split("#")[0]}#/dashboard`;

function LoadingScreen({ dark }) {
  return <View style={[styles.centered, dark && styles.darkBackground]}><View style={styles.mark}><Text style={styles.markText}>L</Text></View><Text style={[styles.title, dark && styles.darkText]}>LabVerse</Text><ActivityIndicator color={dark ? "#cae59a" : "#173f35"} size="large" /><Text style={[styles.message, dark && styles.darkMuted]}>Preparing your laboratory…</Text></View>;
}

function ErrorScreen({ onRetry, dark }) {
  return <View style={[styles.centered, dark && styles.darkBackground]}><Text style={styles.errorCode}>CONNECTION ERROR</Text><Text style={[styles.title, dark && styles.darkText]}>The laboratory could not open.</Text><Text style={[styles.message, dark && styles.darkMuted]}>Check your internet connection, then try again.</Text><Pressable onPress={onRetry} style={styles.button}><Text style={styles.buttonText}>Try again</Text></Pressable><Text selectable style={styles.url}>{websiteUrl}</Text></View>;
}

function NativeWebsite({ onTheme, dark }) {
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

  async function handleReport(event) {
    let requestId;
    try {
      if (new URL(event.nativeEvent.url).origin !== new URL(websiteUrl).origin) return;
      const message = JSON.parse(event.nativeEvent.data);
      if (message.type === "theme" && ["light", "dark"].includes(message.theme)) { onTheme(message.theme); return; }
      if (message.type !== "progress-report") return;
      requestId = message.requestId;
      if (typeof requestId !== "string" || !/^[a-zA-Z0-9-]{12,80}$/.test(requestId)) return;
      if (typeof message.base64 !== "string" || message.base64.length > 12_000_000 || !/^[A-Za-z0-9+/=]+$/.test(message.base64) || !message.base64.startsWith("JVBER")) throw new Error("Invalid PDF report.");
      const filename = `progress-report-${Date.now()}.pdf`;
      if (!message.share && Platform.OS === "android") {
        const permission = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
        if (!permission.granted) throw new Error("Save cancelled. Choose a folder to download your report.");
        const uri = await FileSystem.StorageAccessFramework.createFileAsync(permission.directoryUri, filename, "application/pdf");
        await FileSystem.writeAsStringAsync(uri, message.base64, { encoding: FileSystem.EncodingType.Base64 });
      } else {
        const uri = FileSystem.cacheDirectory + filename;
        await FileSystem.writeAsStringAsync(uri, message.base64, { encoding: FileSystem.EncodingType.Base64 });
        if (!(await Sharing.isAvailableAsync())) throw new Error("Sharing is unavailable on this device.");
        await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: message.share ? "Share progress report" : "Save progress report to Files" });
      }
      webView.current?.injectJavaScript(`window.dispatchEvent(new CustomEvent('native-report-result', {detail:${JSON.stringify({ requestId })}})); true;`);
    } catch (error) {
      if (requestId) webView.current?.injectJavaScript(`window.dispatchEvent(new CustomEvent('native-report-result', {detail:${JSON.stringify({requestId, error:error.message})}})); true;`);
      else Alert.alert("Report unavailable", "Please try again.");
    }
  }

  if (failed) return <ErrorScreen dark={dark} onRetry={() => { setFailed(false); setReloadKey((value) => value + 1); }} />;

  return <WebView key={reloadKey} ref={webView} source={{ uri: appUrl }} onMessage={handleReport} onLoadEnd={() => webView.current?.injectJavaScript("window.dispatchEvent(new Event('native-theme-request')); true;")} injectedJavaScriptBeforeContentLoaded={"window.__nativeReportBridge = true; true;"} injectedJavaScript={"window.__nativeReportBridge = true; true;"} onShouldStartLoadWithRequest={(request) => { if (request.url === "about:blank") return true; try { if (new URL(request.url).origin === new URL(websiteUrl).origin) return true; } catch {} if (/^(https?:|mailto:)/.test(request.url)) Linking.openURL(request.url).catch(() => Alert.alert("Cannot open link", "No compatible app is available.")); return false; }} style={[styles.webView, dark && styles.darkBackground]} startInLoadingState renderLoading={() => <LoadingScreen dark={dark} />} onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)} onError={() => setFailed(true)} onHttpError={({ nativeEvent }) => { if (nativeEvent.statusCode >= 400 && nativeEvent.url?.split("#")[0] === websiteUrl.split("#")[0]) setFailed(true); }} javaScriptEnabled domStorageEnabled allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false} setSupportMultipleWindows={false} mixedContentMode="never" />;
}

export default function App() {
  const scheme = useColorScheme();
  const [theme, setTheme] = useState(null);
  const dark = (theme || scheme) === "dark";
  const backgroundColor = dark ? "#101b18" : "#f7f8f2";
  return <SafeAreaView style={[styles.app, {backgroundColor}]}><StatusBar style={dark ? "light" : "dark"} backgroundColor={backgroundColor} translucent={false} /><NativeWebsite onTheme={setTheme} dark={dark} /></SafeAreaView>;
}

const styles = StyleSheet.create({
  darkBackground: { backgroundColor: "#101b18" }, darkText: { color: "#e4eee8" }, darkMuted: { color: "#adbbb2" },
  app: { flex: 1, paddingTop: Platform.OS === "android" ? (NativeStatusBar.currentHeight || 24) : 0, backgroundColor: "#f7f8f2" }, webView: { flex: 1, backgroundColor: "#f8faf5" },
  centered: { ...StyleSheet.absoluteFillObject, paddingHorizontal: 30, alignItems: "center", justifyContent: "center", backgroundColor: "#f8faf5" },
  mark: { width: 62, height: 68, marginBottom: 20, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: "#173f35" },
  markText: { color: "#cae59a", fontSize: 42, fontFamily: "serif", fontWeight: "800" },
  errorCode: { marginBottom: 12, color: "#97601f", fontSize: 11, fontWeight: "900", letterSpacing: 1.5 },
  title: { marginBottom: 20, color: "#173f35", fontSize: 26, fontWeight: "900", textAlign: "center" },
  message: { maxWidth: 360, marginTop: 15, color: "#64746c", fontSize: 14, lineHeight: 21, textAlign: "center" },
  button: { minWidth: 150, marginTop: 24, paddingHorizontal: 22, paddingVertical: 14, borderRadius: 12, backgroundColor: "#173f35" },
  buttonText: { color: "white", fontWeight: "800", textAlign: "center" }, url: { marginTop: 18, color: "#7d8c84", fontSize: 11 },
});
