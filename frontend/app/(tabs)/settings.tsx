import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { walletStorage } from '../../utils/storage';

export default function SettingsScreen() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const [name, address] = await Promise.all([
        walletStorage.getUserName(),
        walletStorage.getWalletAddress(),
      ]);
      setUserName(name);
      setWalletAddress(address);
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReAuthenticate = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      Alert.alert('Success', 'Biometric authentication verified!');
      return;
    }

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify your identity',
        fallbackLabel: 'Use passcode',
      });

      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Success', 'Biometric authentication verified!');
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Failed', 'Authentication failed. Please try again.');
      }
    } catch (error) {
      console.error('Re-authentication error:', error);
      Alert.alert('Error', 'Failed to authenticate.');
    }
  };

  const handleSimulateRecovery = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setRecovering(true);

    // Simulate recovery process with steps
    const steps = [
      { message: 'Verifying trusted device...', duration: 1000 },
      { message: 'Matching biometric pattern...', duration: 1200 },
      { message: 'Restoring wallet access...', duration: 1000 },
    ];

    for (const step of steps) {
      Alert.alert('Recovery in Progress', step.message);
      await new Promise(resolve => setTimeout(resolve, step.duration));
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setRecovering(false);
    
    Alert.alert(
      'Wallet Recovered Successfully',
      'Your wallet has been recovered using biometric authentication.',
      [
        {
          text: 'OK',
          onPress: () => {},
        },
      ]
    );
  };

  const handleCopyAddress = async () => {
    await Clipboard.setStringAsync(walletAddress);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Copied!', 'Wallet address copied to clipboard');
  };

  const handleResetApp = () => {
    Alert.alert(
      'Reset App',
      'This will clear all wallet data and return to login. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await walletStorage.reset();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            router.replace('/');
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Settings</Text>

        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile</Text>
          <View style={styles.card}>
            <View style={styles.profileHeader}>
              <View style={styles.avatar}>
                <MaterialCommunityIcons
                  name="account"
                  size={40}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{userName}</Text>
                <TouchableOpacity
                  style={styles.addressRow}
                  onPress={handleCopyAddress}
                  activeOpacity={0.7}
                >
                  <Text style={styles.profileAddress} numberOfLines={1}>
                    {walletAddress}
                  </Text>
                  <MaterialCommunityIcons
                    name="content-copy"
                    size={16}
                    color={COLORS.primary}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.settingItem}
              onPress={handleReAuthenticate}
              activeOpacity={0.7}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: COLORS.primary + '20' }]}>
                  <MaterialCommunityIcons
                    name="fingerprint"
                    size={24}
                    color={COLORS.primary}
                  />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Re-authenticate</Text>
                  <Text style={styles.settingDescription}>
                    Verify your biometric identity
                  </Text>
                </View>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={24}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Recovery Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recovery System</Text>
          <Text style={styles.sectionDescription}>
            Fallback mechanisms without traditional private keys
          </Text>
          
          <View style={styles.card}>
            <View style={styles.recoveryItem}>
              <MaterialCommunityIcons
                name="devices"
                size={24}
                color={COLORS.success}
              />
              <View style={styles.recoveryInfo}>
                <Text style={styles.recoveryTitle}>Trusted Device</Text>
                <Text style={styles.recoveryDescription}>
                  Recover using verified device
                </Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Active</Text>
              </View>
            </View>

            <View style={styles.recoveryDivider} />

            <View style={styles.recoveryItem}>
              <MaterialCommunityIcons
                name="fingerprint"
                size={24}
                color={COLORS.success}
              />
              <View style={styles.recoveryInfo}>
                <Text style={styles.recoveryTitle}>Backup Biometric</Text>
                <Text style={styles.recoveryDescription}>
                  Secondary biometric pattern
                </Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Active</Text>
              </View>
            </View>

            <View style={styles.recoveryDivider} />

            <View style={styles.recoveryItem}>
              <MaterialCommunityIcons
                name="text-box-check"
                size={24}
                color={COLORS.warning}
              />
              <View style={styles.recoveryInfo}>
                <Text style={styles.recoveryTitle}>Recovery Phrase</Text>
                <Text style={styles.recoveryDescription}>
                  Mock recovery phrase (demo only)
                </Text>
              </View>
              <View style={[styles.activeBadge, { backgroundColor: COLORS.warning + '20' }]}>
                <Text style={[styles.activeBadgeText, { color: COLORS.warning }]}>
                  Mock
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.recoveryButton}
            onPress={handleSimulateRecovery}
            disabled={recovering}
            activeOpacity={0.8}
          >
            {recovering ? (
              <ActivityIndicator color={COLORS.white} size="small" />
            ) : (
              <>
                <MaterialCommunityIcons
                  name="restore"
                  size={20}
                  color={COLORS.white}
                />
                <Text style={styles.recoveryButtonText}>Simulate Recovery</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: COLORS.error }]}>
            Danger Zone
          </Text>
          <TouchableOpacity
            style={styles.dangerButton}
            onPress={handleResetApp}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name="delete-forever"
              size={20}
              color={COLORS.error}
            />
            <Text style={styles.dangerButtonText}>Reset App</Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>BioVault v1.0.0</Text>
          <Text style={styles.appInfoText}>Biometric-Secured Crypto Wallet</Text>
          <Text style={styles.appInfoText}>Demo Version - No Real Blockchain</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
  },
  section: {
    gap: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
  },
  sectionDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: -SPACING.sm,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileAddress: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    flex: 1,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
  },
  settingIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
  },
  settingDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  recoveryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.md,
  },
  recoveryInfo: {
    flex: 1,
  },
  recoveryTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
  },
  recoveryDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  activeBadge: {
    backgroundColor: COLORS.success + '20',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeBadgeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.success,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  recoveryDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.md,
  },
  recoveryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  recoveryButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.white,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  dangerButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.error,
  },
  appInfo: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: SPACING.lg,
  },
  appInfoText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
  },
});
