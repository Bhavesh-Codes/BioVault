import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import QRCode from 'react-qr-code';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { walletStorage } from '../../utils/storage';
import {
  Currency,
  Balances,
  Transaction,
  formatCurrency,
  formatUSD,
  toUSD,
  truncateAddress,
  calculateBiometricStrength,
} from '../../utils/mockData';
import BiometricStrengthMeter from '../../components/BiometricStrengthMeter';
import QuickActionButton from '../../components/QuickActionButton';
import TransactionItem from '../../components/TransactionItem';
import CryptoIcon from '../../components/CryptoIcon';

export default function DashboardScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [balances, setBalances] = useState<Balances>({ ETH: 0, BTC: 0, USDT: 0 });
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('ETH');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showQR, setShowQR] = useState(false);
  const [biometricStrength, setBiometricStrength] = useState(0);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const balanceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadWalletData();
  }, []);

  useEffect(() => {
    // Animate balance change
    Animated.timing(balanceAnim, {
      toValue: balances[selectedCurrency],
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [selectedCurrency, balances]);

  const loadWalletData = async () => {
    try {
      const [name, address, savedBalances, savedTransactions] = await Promise.all([
        walletStorage.getUserName(),
        walletStorage.getWalletAddress(),
        walletStorage.getBalances(),
        walletStorage.getTransactions(),
      ]);

      setUserName(name);
      setWalletAddress(address);
      setBalances(savedBalances || { ETH: 0, BTC: 0, USDT: 0 });
      setTransactions((savedTransactions || []).slice(0, 4));
      setBiometricStrength(calculateBiometricStrength());

      // Entrance animations
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (error) {
      console.error('Error loading wallet data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAddress = async () => {
    await Clipboard.setStringAsync(walletAddress);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Copied!', 'Wallet address copied to clipboard');
  };

  const handleCurrencyChange = (currency: Currency) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedCurrency(currency);
  };

  const handleSend = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/send/input');
  };

  const handleReceive = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowQR(true);
  };

  const handleSwap = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert('Coming Soon', 'Swap feature will be available soon!');
  };

  const getStrengthLabel = () => {
    if (biometricStrength < 40) return 'Weak';
    if (biometricStrength < 75) return 'Strong';
    return 'Ultra Secure';
  };

  const getStrengthColor = () => {
    if (biometricStrength < 40) return COLORS.error;
    if (biometricStrength < 75) return COLORS.warning;
    return COLORS.success;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const currentBalance = balances[selectedCurrency];
  const usdValue = toUSD(currentBalance, selectedCurrency);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{userName}</Text>
          </View>
          <View style={styles.decentralizedBadge}>
            <MaterialCommunityIcons
              name="network"
              size={16}
              color={COLORS.primary}
            />
            <Text style={styles.decentralizedText}>Decentralized</Text>
          </View>
        </Animated.View>

        {/* Biometric Identity Section */}
        <Animated.View
          style={[
            styles.biometricCard,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <View style={styles.biometricHeader}>
            <MaterialCommunityIcons
              name="fingerprint"
              size={40}
              color={COLORS.primary}
            />
            <View style={styles.biometricInfo}>
              <Text style={styles.biometricTitle}>Biometric Identity Active</Text>
              <Text style={styles.biometricSubtitle}>Your identity is your key</Text>
            </View>
            <View style={styles.verifiedBadge}>
              <MaterialCommunityIcons
                name="shield-check"
                size={20}
                color={COLORS.success}
              />
            </View>
          </View>
        </Animated.View>

        {/* Balance Card */}
        <Animated.View
          style={[
            styles.balanceCard,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryDark]}
            style={styles.balanceGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.balanceHeader}>
              <Text style={styles.balanceLabel}>Total Balance</Text>
              <View style={styles.currencySelector}>
                {(['ETH', 'BTC', 'USDT'] as Currency[]).map((currency) => (
                  <TouchableOpacity
                    key={currency}
                    style={[
                      styles.currencyButton,
                      selectedCurrency === currency && styles.currencyButtonActive,
                    ]}
                    onPress={() => handleCurrencyChange(currency)}
                  >
                    <CryptoIcon
                      currency={currency}
                      size={14}
                      color={selectedCurrency === currency ? COLORS.primary : COLORS.white}
                    />
                    <Text
                      style={[
                        styles.currencyButtonText,
                        selectedCurrency === currency && styles.currencyButtonTextActive,
                      ]}
                    >
                      {currency}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <Text style={styles.balanceAmount}>
              {formatCurrency(currentBalance, selectedCurrency)} {selectedCurrency}
            </Text>
            <Text style={styles.balanceUSD}>{formatUSD(usdValue)}</Text>

            <TouchableOpacity
              style={styles.addressContainer}
              onPress={handleCopyAddress}
              activeOpacity={0.7}
            >
              <Text style={styles.addressText}>{truncateAddress(walletAddress, 8, 6)}</Text>
              <MaterialCommunityIcons name="content-copy" size={16} color={COLORS.white} />
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>

        {/* Biometric Strength Meter */}
        <Animated.View
          style={[
            styles.strengthCard,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <View style={styles.strengthHeader}>
            <Text style={styles.strengthTitle}>Biometric Strength</Text>
            <View style={styles.strengthBadge}>
              <Text style={[styles.strengthPercentage, { color: getStrengthColor() }]}>
                {biometricStrength}%
              </Text>
              <Text style={[styles.strengthLabel, { color: getStrengthColor() }]}>
                {getStrengthLabel()}
              </Text>
            </View>
          </View>
          <BiometricStrengthMeter strength={biometricStrength} />
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View
          style={[
            styles.quickActions,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <QuickActionButton icon="send" label="Send" onPress={handleSend} />
          <QuickActionButton icon="qrcode" label="Receive" onPress={handleReceive} />
          <QuickActionButton icon="swap-horizontal" label="Swap" onPress={handleSwap} />
        </Animated.View>

        {/* Recent Activity */}
        <Animated.View
          style={[
            styles.activitySection,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={() => router.push('/activity')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.transactionList}>
            {transactions.length > 0 ? (
              transactions.map((tx) => (
                <TransactionItem key={tx.id} transaction={tx} />
              ))
            ) : (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons
                  name="history"
                  size={48}
                  color={COLORS.textTertiary}
                />
                <Text style={styles.emptyStateText}>No transactions yet</Text>
              </View>
            )}
          </View>
        </Animated.View>
      </ScrollView>

      {/* QR Code Modal */}
      <Modal
        visible={showQR}
        transparent
        animationType="fade"
        onRequestClose={() => setShowQR(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.qrModal}>
            <View style={styles.qrHeader}>
              <Text style={styles.qrTitle}>Receive {selectedCurrency}</Text>
              <TouchableOpacity
                onPress={() => setShowQR(false)}
                style={styles.qrCloseIcon}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color={COLORS.textPrimary}
                />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.qrSubtitle}>Scan this QR code to send funds to your wallet</Text>
            
            <View style={styles.qrPlaceholder}>
              <QRCode
                value={walletAddress}
                size={200}
                bgColor={COLORS.white}
                fgColor={COLORS.black}
              />
            </View>
            
            <View style={styles.qrAddressContainer}>
              <Text style={styles.qrAddressLabel}>Your Wallet Address</Text>
              <Text style={styles.qrAddress}>{walletAddress}</Text>
            </View>
            
            <TouchableOpacity style={styles.copyButton} onPress={handleCopyAddress}>
              <MaterialCommunityIcons name="content-copy" size={20} color={COLORS.white} />
              <Text style={styles.copyButtonText}>Copy Address</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  scrollContent: {
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  userName: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  decentralizedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  decentralizedText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  biometricCard: {
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  biometricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  biometricInfo: {
    flex: 1,
  },
  biometricTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
  },
  biometricSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  verifiedBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.success + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceCard: {
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  balanceGradient: {
    padding: SPACING.lg,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  balanceLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.white,
    opacity: 0.9,
  },
  currencySelector: {
    flexDirection: 'row',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 4,
    borderRadius: 8,
  },
  currencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  currencyButtonActive: {
    backgroundColor: COLORS.white,
  },
  currencyButtonText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.white,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  currencyButtonTextActive: {
    color: COLORS.primary,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.white,
    marginBottom: 4,
  },
  balanceUSD: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.white,
    opacity: 0.9,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: SPACING.md,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  addressText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.white,
    fontWeight: FONT_WEIGHTS.medium,
  },
  strengthCard: {
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  strengthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  strengthTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
  },
  strengthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  strengthPercentage: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
  },
  strengthLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.medium,
  },
  quickActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
  },
  activitySection: {
    gap: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
  },
  seeAllText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  transactionList: {
    gap: SPACING.sm,
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  emptyStateText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textTertiary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  qrModal: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  qrHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: SPACING.sm,
  },
  qrCloseIcon: {
    padding: 4,
  },
  qrTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
  },
  qrSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  qrPlaceholder: {
    width: 240,
    height: 240,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  qrAddressContainer: {
    width: '100%',
    backgroundColor: COLORS.cardElevated,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.lg,
  },
  qrAddressLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginBottom: 4,
    textAlign: 'center',
  },
  qrAddress: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textPrimary,
    textAlign: 'center',
    fontWeight: FONT_WEIGHTS.medium,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: 8,
    width: '100%',
    justifyContent: 'center',
  },
  copyButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
