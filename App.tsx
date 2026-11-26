import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Poppins_400Regular, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { StoreProvider, useStore } from './src/store';
import { setUnauthorizedHandler } from './src/api';
import { C } from './src/theme';
import { Splash, Onboarding, AuthScreen, ServerScreen, Forgot, Otp, NewPass, LocationScreen, ConsentScreen } from './src/screens/Auth';
import { MainTabs, FoodDetail } from './src/screens/Main';
import { Checkout, Payment, Success, OrderDetail } from './src/screens/Checkout';
import * as X from './src/screens/Extra';
import { ToastHost } from './src/ui';

const Stack = createNativeStackNavigator();
const navRef = createNavigationContainerRef<any>();

function Root() {
  const { logout, showToast } = useStore();
  React.useEffect(() => { setUnauthorizedHandler(() => { logout().then(() => { showToast('Sesi berakhir', 'Silakan masuk lagi.', 'warn'); if (navRef.isReady()) navRef.reset({ index: 0, routes: [{ name: 'Auth' }] }); }); }); }, []);
  return null;
}

export default function App() {
  const [ok] = useFonts({ Poppins_400Regular, Poppins_600SemiBold, Poppins_700Bold });
  if (!ok) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}><ActivityIndicator color={C.primary} /></View>;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <NavigationContainer ref={navRef}>
          <Root />
          <StatusBar style="dark" />
          <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
            <Stack.Screen name="Splash" component={Splash} />
            <Stack.Screen name="Onboarding" component={Onboarding} />
            <Stack.Screen name="Auth" component={AuthScreen} />
            <Stack.Screen name="Server" component={ServerScreen} />
            <Stack.Screen name="Forgot" component={Forgot} />
            <Stack.Screen name="Otp" component={Otp} />
            <Stack.Screen name="NewPass" component={NewPass} />
            <Stack.Screen name="Location" component={LocationScreen} />
            <Stack.Screen name="Consent" component={ConsentScreen} />
            <Stack.Screen name="PrivacyData" component={X.PrivacyData} />
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="FoodDetail" component={FoodDetail} />
            <Stack.Screen name="Checkout" component={Checkout} />
            <Stack.Screen name="Payment" component={Payment} />
            <Stack.Screen name="Success" component={Success} />
            <Stack.Screen name="OrderDetail" component={OrderDetail} />
            <Stack.Screen name="Notifications" component={X.Notifications} />
            <Stack.Screen name="Favorites" component={X.Favorites} />
            <Stack.Screen name="Help" component={X.Help} />
            <Stack.Screen name="HelpDetail" component={X.HelpDetail} />
            <Stack.Screen name="About" component={X.About} />
            <Stack.Screen name="Terms" component={X.Terms} />
            <Stack.Screen name="Privacy" component={X.Privacy} />
            <Stack.Screen name="EditProfile" component={X.EditProfile} />
            <Stack.Screen name="Addresses" component={X.Addresses} />
            <Stack.Screen name="AddressForm" component={X.AddressForm} />
            <Stack.Screen name="PickLocation" component={X.PickLocation} />
            <Stack.Screen name="Shop" component={X.Shop} />
            <Stack.Screen name="Reviews" component={X.Reviews} />
            <Stack.Screen name="WriteReview" component={X.WriteReview} />
            <Stack.Screen name="CancelOrder" component={X.CancelOrder} />
            <Stack.Screen name="Cancelled" component={X.Cancelled} />
            <Stack.Screen name="Complaint" component={X.Complaint} />
            <Stack.Screen name="ComplaintSent" component={X.ComplaintSent} />
            <Stack.Screen name="Offline" component={X.Offline} />
          </Stack.Navigator>
        </NavigationContainer>
        <ToastHost />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
