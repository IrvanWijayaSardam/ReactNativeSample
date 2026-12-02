import {useCallback, useEffect, useState} from 'react';
import {BackHandler, StatusBar, useColorScheme} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import OnboardingScreen from './src/screens/OnboardingScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';

type Screen = 'onboarding' | 'login' | 'register' | 'home';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  // Navigation history: the last entry is the screen currently shown.
  // Keeping the full history lets the Android hardware back button pop
  // to the previous screen instead of exiting the app.
  const [history, setHistory] = useState<Screen[]>(['onboarding']);
  const screen = history[history.length - 1];

  // Forward navigation: push a screen so back can return here.
  const push = useCallback((next: Screen) => {
    setHistory(prev => [...prev, next]);
  }, []);

  // Pop to the previous screen. No-op when already at the root.
  const goBack = useCallback(() => {
    setHistory(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  // Replace the whole stack with a single screen. Used for auth transitions
  // where going "back" should NOT return (e.g. after login, logout, or
  // finishing registration you shouldn't be able to back into the form).
  const reset = useCallback((next: Screen) => {
    setHistory([next]);
  }, []);

  // Wire up the Android hardware back button. Returning true tells Android we
  // handled the press (stay in the app); false lets the OS exit/background it.
  useEffect(() => {
    const onHardwareBack = () => {
      if (history.length > 1) {
        goBack();
        return true;
      }
      return false; // at the root screen -> allow default (exit app)
    };

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onHardwareBack,
    );
    return () => subscription.remove();
  }, [history, goBack]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {screen === 'onboarding' && (
        <OnboardingScreen onContinue={() => push('login')} />
      )}
      {screen === 'login' && (
        <LoginScreen
          onLogin={() => reset('home')}
          onGoRegister={() => push('register')}
        />
      )}
      {screen === 'register' && (
        <RegisterScreen
          onRegistered={() => reset('home')}
          onGoLogin={goBack}
        />
      )}
      {screen === 'home' && <HomeScreen onLogout={() => reset('login')} />}
    </SafeAreaProvider>
  );
}

export default App;
