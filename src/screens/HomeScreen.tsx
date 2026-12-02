import {useState, useEffect, useCallback} from 'react';
import {
  Alert,
  AppState,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
  NativeModules,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import DeviceInfo from '../deviceInfo';
import crc32 from '../crc32';
import {colors} from '../theme';

const GOAL = 99999;

type Props = {
  onLogout?: () => void;
};

function HomeScreen({onLogout}: Props) {
  const safeAreaInsets = useSafeAreaInsets();
  const [gold, setGold] = useState(0);
  const [deviceIds, setDeviceIds] = useState({
    instanceId: 'Loading…',
    androidId: 'Loading…',
    instanceIdCrc32: 'Loading…',
  });
  const [threat, setThreat] = useState<{code: string; timestamp: string} | null>(
    null,
  );

  const readThreat = useCallback(() => {
    NativeModules.IntentData.getIntentExtras()
      .then((extras: {threat_code?: string; timestamp?: string}) => {
        if (extras.threat_code) {
          setThreat({
            code: extras.threat_code,
            timestamp: extras.timestamp ?? '',
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    Promise.all([DeviceInfo.getInstanceId(), DeviceInfo.getAndroidId()])
      .then(([instanceId, androidId]) =>
        setDeviceIds({
          instanceId,
          androidId,
          instanceIdCrc32: crc32(instanceId),
        }),
      )
      .catch(error => {
        const message = error instanceof Error ? error.message : String(error);
        setDeviceIds({
          instanceId: `Error: ${message}`,
          androidId: `Error: ${message}`,
          instanceIdCrc32: `Error: ${message}`,
        });
      });
    readThreat();
    const sub = AppState.addEventListener('change', next => {
      if (next === 'active') {
        readThreat();
      }
    });
    return () => sub.remove();
  }, [readThreat]);

  const dismissThreat = useCallback(() => setThreat(null), []);

  const addGold = () =>
    setGold(g => {
      const next = g + 1;
      if (next >= GOAL) {
        if (Platform.OS === 'android') {
          ToastAndroid.show('App been hacked', ToastAndroid.SHORT);
        } else {
          Alert.alert('App been hacked');
        }
      }
      return next;
    });

  const percent = Math.min((gold / GOAL) * 100, 100);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: safeAreaInsets.top + 8,
          paddingBottom: safeAreaInsets.bottom + 24,
        },
      ]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🪙 Gold Rush</Text>
          {onLogout && (
            <TouchableOpacity
              onPress={onLogout}
              accessibilityRole="button"
              accessibilityLabel="Log out">
              <Text style={styles.logout}>Log out</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Threat banner */}
        {threat && (
          <View style={styles.threatBanner}>
            <Text style={styles.threatTitle}>⚠️ THREAT DETECTED</Text>
            <Text style={styles.threatDetail}>Code: {threat.code}</Text>
            {threat.timestamp ? (
              <Text style={styles.threatDetail}>Time: {threat.timestamp}</Text>
            ) : null}
            <TouchableOpacity onPress={dismissThreat} style={styles.threatDismiss}>
              <Text style={styles.threatDismissText}>Dismiss</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Device identifiers */}
        <View style={styles.deviceCard}>
          <Text style={styles.deviceTitle}>Device identifiers</Text>
          <Text style={styles.deviceLabel}>
            react-native-device-info getInstanceId()
          </Text>
          <Text selectable style={styles.deviceValue}>
            {deviceIds.instanceId}
          </Text>
          <Text style={styles.deviceLabel}>getInstanceId() CRC32</Text>
          <Text selectable style={styles.deviceValue}>
            {deviceIds.instanceIdCrc32}
          </Text>
          <Text style={styles.deviceLabel}>
            Settings.Secure.ANDROID_ID (getAndroidId)
          </Text>
          <Text selectable style={styles.deviceValue}>
            {deviceIds.androidId}
          </Text>
        </View>

        {/* Goal card */}
        <View style={styles.goalCard}>
          <Text style={styles.goalTitle}>🏆 Gold Rush</Text>
          <Text style={styles.goalSub}>
            Claim {GOAL.toLocaleString()} gold bars to win
          </Text>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, {width: `${percent}%` as any}]} />
          </View>
          <Text style={styles.progressLabel}>
            {gold.toLocaleString()} / {GOAL.toLocaleString()} (
            {percent.toFixed(1)}
            %)
          </Text>
        </View>

        {/* Gold bar display */}
        <View style={styles.goldDisplay}>
          <Text style={styles.goldEmoji}>🪙</Text>
          <Text style={styles.goldCount}>{gold.toLocaleString()}</Text>
          <Text style={styles.goldLabel}>gold bars</Text>
        </View>

        {/* Big tap button */}
        <View style={styles.tapArea}>
          <TouchableOpacity
            style={styles.claimBtn}
            onPress={addGold}
            activeOpacity={0.7}>
            <Text style={styles.claimBtnText}>👆 CLAIM GOLD BAR</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingTop: 8,
    paddingBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.accentText,
  },
  logout: {
    fontSize: 13,
    color: colors.muted,
  },
  deviceCard: {
    marginHorizontal: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.card,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  deviceTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  deviceLabel: {
    marginTop: 6,
    fontSize: 12,
    color: colors.muted,
  },
  deviceValue: {
    fontSize: 14,
    color: colors.textStrong,
  },
  goalCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.card,
    gap: 12,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  goalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.accentText,
    textAlign: 'center',
  },
  goalSub: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
  progressBg: {
    height: 20,
    backgroundColor: colors.cardAlt,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.accent,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
  },
  progressLabel: {
    fontSize: 13,
    color: '#cbd5e1',
    textAlign: 'center',
  },
  goldDisplay: {
    alignItems: 'center',
    gap: 4,
    marginVertical: 24,
  },
  goldEmoji: {
    fontSize: 64,
  },
  goldCount: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.accentText,
  },
  goldLabel: {
    fontSize: 16,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  tapArea: {
    marginHorizontal: 16,
    padding: 16,
  },
  claimBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  claimBtnText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  threatBanner: {
    marginHorizontal: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.dangerBg,
    borderWidth: 2,
    borderColor: colors.dangerBorder,
    gap: 6,
  },
  threatTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fca5a5',
  },
  threatDetail: {
    fontSize: 13,
    color: '#fecaca',
  },
  threatDismiss: {
    marginTop: 4,
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: colors.danger,
  },
  threatDismissText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
});

export default HomeScreen;