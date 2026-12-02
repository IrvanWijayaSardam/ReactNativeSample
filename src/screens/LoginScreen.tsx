import {useEffect, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import ScreenGuardModule, {useSGScreenShot} from 'react-native-screenguard';
import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import {colors} from '../theme';

type Props = {
  onLogin: () => void;
  onGoRegister: () => void;
};

function LoginScreen({onLogin, onGoRegister}: Props) {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Protect the login screen (credentials) from screenshots & screen recording.
  // The guard is active only while this screen is mounted; it is torn down on
  // unmount so the rest of the app is unaffected.
  useEffect(() => {
    let cancelled = false;

    const activateGuard = async () => {
      try {
        await ScreenGuardModule.initSettings({
          enableCapture: true, // detect screenshots
          enableRecord: true, // detect screen recording (iOS 13+, Android 15+)
          getScreenshotPath: false,
          displayScreenGuardOverlay: true, // iOS: cover content on capture
          // Android: rely on FLAG_SECURE only (no overlay). The overlay can sit
          // on top of the UI and swallow touches; FLAG_SECURE already blocks
          // screenshots and screen recording without any interactable layer.
          displayScreenguardOverlayAndroid: false,
          timeAfterResume: 1000,
        });
        if (cancelled) {
          return;
        }
        await ScreenGuardModule.register({
          backgroundColor: colors.background,
        });
      } catch (err) {
        console.warn('ScreenGuard activation failed', err);
      }
    };

    activateGuard();

    return () => {
      cancelled = true;
      ScreenGuardModule.unregister().catch(() => {
        // guard may not have been registered yet; ignore
      });
    };
  }, []);

  // Optional: react when a screenshot is attempted while on this screen.
  useSGScreenShot(() => {
    console.warn('Screenshot detected on the login screen.');
  });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24},
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={styles.emoji}>🪙</Text>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Log in to keep claiming gold bars.</Text>

        <View style={styles.form}>
          <FormField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
          />
          <FormField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
          />
        </View>

        <TouchableOpacity onPress={onLogin} style={styles.forgot}>
          <Text style={styles.forgotText}>Forgot password?</Text>
        </TouchableOpacity>

        <View style={styles.actions}>
          <PrimaryButton label="Log In" onPress={onLogin} />
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.switchText}>New here?</Text>
          <TouchableOpacity
            onPress={onGoRegister}
            accessibilityRole="button"
            accessibilityLabel="Create an account">
            <Text style={styles.switchLink}>Create an account</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.hint}>
          Demo build — any credentials take you straight to the game.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingHorizontal: 20,
    flexGrow: 1,
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 48,
    textAlign: 'center',
  },
  title: {
    marginTop: 12,
    fontSize: 28,
    fontWeight: '800',
    color: colors.textStrong,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
  form: {
    marginTop: 28,
    gap: 16,
  },
  forgot: {
    marginTop: 14,
    alignSelf: 'flex-end',
  },
  forgotText: {
    fontSize: 13,
    color: colors.muted,
  },
  actions: {
    marginTop: 24,
  },
  switchRow: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  switchText: {
    fontSize: 14,
    color: colors.muted,
  },
  switchLink: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.accentText,
  },
  hint: {
    marginTop: 28,
    fontSize: 12,
    color: colors.border,
    textAlign: 'center',
  },
});

export default LoginScreen;
