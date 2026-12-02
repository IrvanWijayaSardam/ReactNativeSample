import {useEffect} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import {colors} from '../theme';
import SecurityReportMetadata from '../securityReportMetadata';

type Props = {
  onContinue: () => void;
};

const FEATURES = [
  {
    icon: '🪙',
    title: 'Tap to claim',
    body: 'Every tap adds a gold bar to your stash. No cooldowns, no limits.',
  },
  {
    icon: '🏆',
    title: 'Chase the goal',
    body: 'Stack 99,999 bars to win. The progress bar keeps score in real time.',
  },
  {
    icon: '🔐',
    title: 'Device aware',
    body: 'We read your device identifiers so progress follows the right device.',
  },
];

function OnboardingScreen({onContinue}: Props) {
  const insets = useSafeAreaInsets();

  // AppSealing custom metadata: store our own generated device ID so security
  // reports carry it as customMetadata.generatedAndroidId.
  useEffect(() => {
    SecurityReportMetadata.ensureDeviceId();
  }, []);

  return (
    <View style={[styles.container, {paddingTop: insets.top + 24}]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.badge}>
          <Text style={styles.badgeEmoji}>🪙</Text>
        </View>

        <Text style={styles.title}>Gold Rush</Text>
        <Text style={styles.subtitle}>
          A tiny tap game that turns idle seconds into a pile of gold.
        </Text>

        <View style={styles.featureList}>
          {FEATURES.map(feature => (
            <View key={feature.title} style={styles.featureCard}>
              <Text style={styles.featureIcon}>{feature.icon}</Text>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureBody}>{feature.body}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.footnote}>
          By continuing you agree to our imaginary Terms & Privacy Policy.
        </Text>
      </ScrollView>

      <View style={[styles.footer, {paddingBottom: insets.bottom + 16}]}>
        <PrimaryButton label="Get Started" onPress={onContinue} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  badge: {
    alignSelf: 'center',
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.accent,
    marginTop: 16,
  },
  badgeEmoji: {
    fontSize: 56,
  },
  title: {
    marginTop: 24,
    fontSize: 34,
    fontWeight: '800',
    color: colors.accentText,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    textAlign: 'center',
  },
  featureList: {
    marginTop: 28,
    gap: 12,
  },
  featureCard: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureIcon: {
    fontSize: 26,
  },
  featureText: {
    flex: 1,
    gap: 4,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textStrong,
  },
  featureBody: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
  footnote: {
    marginTop: 24,
    fontSize: 12,
    lineHeight: 18,
    color: colors.border,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.card,
  },
});

export default OnboardingScreen;
