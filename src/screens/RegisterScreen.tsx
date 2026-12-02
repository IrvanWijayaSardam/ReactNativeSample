import {useState} from 'react';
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
import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import {colors} from '../theme';

type Props = {
  onRegistered: () => void;
  onGoLogin: () => void;
};

function RegisterScreen({onRegistered, onGoLogin}: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const mismatch = confirm.length > 0 && password !== confirm;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24},
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          onPress={onGoLogin}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Back to login">
          <Text style={styles.backText}>‹ Back to login</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>
          One minute to set up, then it's all tapping.
        </Text>

        <View style={styles.form}>
          <FormField
            label="Name"
            value={name}
            onChangeText={setName}
            placeholder="Ada Lovelace"
            autoCapitalize="words"
          />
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
            placeholder="At least 8 characters"
            secureTextEntry
          />
          <FormField
            label="Confirm password"
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Repeat password"
            secureTextEntry
          />
          {mismatch && (
            <Text style={styles.error}>Passwords don't match.</Text>
          )}
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            label="Create Account"
            onPress={onRegistered}
            disabled={mismatch}
          />
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.switchText}>Already registered?</Text>
          <TouchableOpacity
            onPress={onGoLogin}
            accessibilityRole="button"
            accessibilityLabel="Log in">
            <Text style={styles.switchLink}>Log in</Text>
          </TouchableOpacity>
        </View>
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
  back: {
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  backText: {
    fontSize: 14,
    color: colors.muted,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textStrong,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: colors.muted,
  },
  form: {
    marginTop: 24,
    gap: 16,
  },
  error: {
    fontSize: 12,
    color: '#fca5a5',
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
});

export default RegisterScreen;
