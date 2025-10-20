// App.js
// Expo-managed React Native app example
// Features:
// - WebView that loads your Next.js web app
// - Securely stores auth token and push token
// - Background location updates every 5 minutes (expo-location + expo-task-manager)// - FCM push notifications (expo-notifications)
// Important: Configure Firebase (google-services.json / GoogleService-Info.plist) and build with EAS for FCM & background tasks to work on iOS/Android.

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, Button, Alert, Platform, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import * as SecureStore from 'expo-secure-store';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

const LOCATION_TASK_NAME = 'BACKGROUND_LOCATION_TASK_EXAMPLE';

// Define background task to receive location updates
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error('Background location task error:', error);
    return;
  }
  if (data) {
    const { locations } = data;
    const loc = locations && locations.length ? locations[0] : null;
    if (loc) {
      try {
        console.log('Background location:', loc.coords);
        // Read tokens from SecureStore and send to backend
        const authToken = await SecureStore.getItemAsync('authToken');
        const pushToken = await SecureStore.getItemAsync('pushToken');
        // send to your API (replace URL)
        await fetch('https://api.example.com/device/location', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
          body: JSON.stringify({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            accuracy: loc.coords.accuracy,
            timestamp: loc.timestamp,
            pushToken,
          }),
        });
      } catch (e) {
        console.error('Failed to send background location', e);
      }
    }
  }
});

// Configure how notifications are shown when received in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const webviewRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [isTracking, setIsTracking] = useState(false);
  const [pushToken, setPushToken] = useState(null);
  const [authToken, setAuthToken] = useState(null);

  useEffect(() => {
    (async () => {
      // Load saved auth token (if any) and pushToken
      const savedAuth = await SecureStore.getItemAsync('authToken');
      const savedPush = await SecureStore.getItemAsync('pushToken');
      if (savedAuth) setAuthToken(savedAuth);
      if (savedPush) setPushToken(savedPush);

      // Register for push notifications
      const token = await registerForPushNotificationsAsync();
      if (token) {
        setPushToken(token);
        await SecureStore.setItemAsync('pushToken', token);
        // optionally send pushToken to backend here
      }

      // Start background location updates if not already
      const registered = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
      if (!registered) {
        const ok = await startBackgroundLocation();
        setIsTracking(ok);
      } else {
        setIsTracking(true);
      }

      setLoading(false);
    })();

    // Notification listeners (foreground + response)
    const sub1 = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received (foreground):', notification);
      // you can forward to webview if needed
      const msg = JSON.stringify({ type: 'notification', payload: notification });
      webviewRef.current?.postMessage(msg);
    });

    const sub2 = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification response:', response);
      // When user taps notification - you can open a specific route in web app
      const msg = JSON.stringify({ type: 'notificationResponse', payload: response });
      webviewRef.current?.postMessage(msg);
    });

    return () => {
      sub1.remove();
      sub2.remove();
    };
  }, []);

  // Function to start location updates
  async function startBackgroundLocation() {
    try {
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      if (foregroundStatus !== 'granted') {
        Alert.alert('Permission denied', 'Foreground location permission is required.');
        return false;
      }
      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      if (backgroundStatus !== 'granted') {
        Alert.alert('Permission denied', 'Background location permission is required.');
        return false;
      }

      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.Highest,
        timeInterval: 300000, // 5 minutes in ms
        distanceInterval: 0,
        // For Android foreground service notification
        foregroundService: {
          notificationTitle: 'Tracking your location',
          notificationBody: 'Your location is being shared every 5 minutes',
          notificationColor: '#FF0000',
        },
        pausesUpdatesAutomatically: false,
        showsBackgroundLocationIndicator: true,
      });

      console.log('Background location started');
      return true;
    } catch (e) {
      console.error('Failed to start background location', e);
      return false;
    }
  }

  // Function to stop tracking
  async function stopBackgroundLocation() {
    try {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
      setIsTracking(false);
      console.log('Background location stopped');
    } catch (e) {
      console.error('Failed to stop background location', e);
    }
  }

  // Register for push notifications and return token
  async function registerForPushNotificationsAsync() {
    try {
      if (!Device.isDevice) {
        Alert.alert('Must use physical device', 'Push notifications require a physical device.');
        return null;
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        Alert.alert('Failed to get push permission');
        return null;
      }

      const tokenData = await Notifications.getExpoPushTokenAsync();
      const token = tokenData.data;
      console.log('Expo Push Token:', token);
      return token;
    } catch (e) {
      console.error('Failed to get push token', e);
      return null;
    }
  }

  // WebView message handler (receives messages from web app)
  function onWebViewMessage(event) {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      console.log('Message from web:', msg);
      if (msg.type === 'setAuthToken') {
        // Web app sent auth token after login
        SecureStore.setItemAsync('authToken', msg.token);
        setAuthToken(msg.token);
      }
      if (msg.type === 'logout') {
        SecureStore.deleteItemAsync('authToken');
        setAuthToken(null);
      }
      if (msg.type === 'requestLocation') {
        // send latest location from native (if needed)
        sendLatestLocationToWeb();
      }
    } catch (e) {
      console.error('Failed to parse webview message', e);
    }
  }

  // Inject auth & push tokens into webview when it loads
  async function onWebViewLoad() {
    const at = await SecureStore.getItemAsync('authToken');
    const pt = await SecureStore.getItemAsync('pushToken');
    const js = [];
    if (at) js.push(`localStorage.setItem('authToken', '${at}');`);
    if (pt) js.push(`localStorage.setItem('pushToken', '${pt}');`);
    js.push(`window.dispatchEvent(new Event('nativeReady'));`);
    const inject = js.join('\n');
    webviewRef.current?.injectJavaScript(inject);
    console.log('Injected tokens into webview');
  }

  // Optionally get latest location and send to web
  async function sendLatestLocationToWeb() {
    try {
      const loc = await Location.getLastKnownPositionAsync();
      if (loc) {
        const payload = JSON.stringify({ type: 'location', payload: loc });
        webviewRef.current?.postMessage(payload);
      }
    } catch (e) {
      console.error('Failed to get last known location', e);
    }
  }

  // Simple UI controls for demo
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Initializing...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Hybrid App (WebView + Native)</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button title={isTracking ? 'Stop Tracking' : 'Start Tracking'} onPress={() => (isTracking ? stopBackgroundLocation() : startBackgroundLocation())} />
          <Button title="Send Test Notification" onPress={async () => {
            // Send a local notification for demo
            await Notifications.scheduleNotificationAsync({
              content: { title: 'Test', body: 'This is a local test notification' },
              trigger: null,
            });
          }} />
        </View>
      </View>

      <WebView
        ref={webviewRef}
        source={{ uri: 'https://your-nextjs-app.example.com' }}
        onMessage={onWebViewMessage}
        onLoadEnd={onWebViewLoad}
        originWhitelist={["*"]}
        sharedCookiesEnabled={true}
        domStorageEnabled={true}
        style={{ flex: 1 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 12, backgroundColor: '#f6f6f6' },
  title: { fontWeight: 'bold', marginBottom: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

// NOTES:
// - Replace 'https://api.example.com/device/location' and 'https://your-nextjs-app.example.com' with your endpoints.
// - For production on iOS/Android you must configure Firebase for push notifications and build with EAS.
// - Add proper error handling, retries, and battery-optimizations as needed.
// - Ensure GDPR / privacy consent for background tracking and push notifications.
