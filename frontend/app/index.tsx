import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../constants/theme';
import { walletStorage } from '../utils/storage';
import { INITIAL_BALANCES, INITIAL_TRANSACTIONS } from '../utils/mockData';

export default function LoginScreen() {
  const router = useRouter();
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [hasHardware, setHasHardware] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    checkBiometricSupport();
    initializeWallet();
  }, []);

  const checkBiometricSupport = async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    setHasHardware(compatible);
    
    if (compatible) {
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setIsEnrolled(enrolled);
    }
  };

  const initializeWallet = async () => {
    // Initialize wallet data if first time
    const balances = await walletStorage.getBalances();
    if (!balances) {
      await walletStorage.saveBalances(INITIAL_BALANCES);
    }
    
    const transactions = await walletStorage.getTransactions();
    if (!transactions) {
      await walletStorage.saveTransactions(INITIAL_TRANSACTIONS);
    }
    
    await walletStorage.initializeWallet();
  };

  const handleAuthenticate = async () => {
    if (!hasHardware || !isEnrolled) {
      // For testing in simulator/emulator or if no biometric setup
      // On web, skip alert and go directly to dashboard
      if (Platform.OS === 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace('/(tabs)');
        return;
      }
      
      Alert.alert(
        'Biometric Not Available',
        'Biometric authentication is not available on this device. Proceeding with demo mode.',
        [
          {
            text: 'Continue',
            onPress: () => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.replace('/(tabs)');
            },
          },
        ]
      );
      return;
    }

    setIsAuthenticating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock your BioVault wallet',
        fallbackLabel: 'Use passcode',
        disableDeviceFallback: false,
      });

      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        // Small delay for better UX
        setTimeout(() => {
          router.replace('/(tabs)');
        }, 300);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Authentication Failed', 'Please try again.');
      }
    } catch (error) {
      console.error('Authentication error:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'Failed to authenticate. Please try again.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Logo Section */}
      <View style={styles.logoContainer}>
        <View style={styles.logoCircle}>
          <MaterialCommunityIcons
            name="fingerprint"
            size={80}
            color={COLORS.primary}
          />
        </View>
        <Text style={styles.title}>BioVault</Text>
        <Text style={styles.subtitle}>Your identity is your key</Text>
      </View>

      {/* Info Section */}
      <View style={styles.infoContainer}>
        <View style={styles.featureRow}>
          <MaterialCommunityIcons
            name="shield-check"
            size={24}
            color={COLORS.primary}
          />
          <Text style={styles.featureText}>Biometric-secured wallet</Text>
        </View>
        <View style={styles.featureRow}>
          <MaterialCommunityIcons
            name="database-lock"
            size={24}
            color={COLORS.primary}
          />
          <Text style={styles.featureText}>Decentralized & private</Text>
        </View>
        <View style={styles.featureRow}>
          <MaterialCommunityIcons
            name="flash"
            size={24}
            color={COLORS.primary}
          />
          <Text style={styles.featureText}>Instant transactions</Text>
        </View>
      </View>

      {/* Action Section */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={styles.unlockButton}
          onPress={handleAuthenticate}
          disabled={isAuthenticating}
          activeOpacity={0.8}
        >
          {isAuthenticating ? (
            <ActivityIndicator color={COLORS.white} size="small" />
          ) : (
            <>
              <MaterialCommunityIcons
                name="fingerprint"
                size={24}
                color={COLORS.white}
                style={styles.buttonIcon}
              />
              <Text style={styles.unlockButtonText}>Unlock Wallet</Text>
            </>
          )}
        </TouchableOpacity>
        
        {!isEnrolled && hasHardware && (
          <Text style={styles.warningText}>
            Please set up biometric authentication on your device
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'space-between',
    paddingTop: 100,
    paddingBottom: 50,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 42,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  infoContainer: {
    gap: SPACING.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 12,
  },
  featureText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: FONT_WEIGHTS.medium,
  },
  actionContainer: {
    gap: SPACING.md,
  },
  unlockButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md + 2,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonIcon: {
    marginRight: SPACING.sm,
  },
  unlockButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
  },
  warningText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.warning,
    textAlign: 'center',
  },
});