import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { walletStorage } from '../../utils/storage';
import { Currency, Balances, formatCurrency, EXCHANGE_RATES } from '../../utils/mockData';
import QRScanner from '../../components/QRScanner';
import CryptoIcon from '../../components/CryptoIcon';

export default function SendInputScreen() {
  const router = useRouter();
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('ETH');
  const [balances, setBalances] = useState<Balances>({ ETH: 0, BTC: 0, USDT: 0 });
  const [fee, setFee] = useState(0.0021);
  const [showScanner, setShowScanner] = useState(false);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    loadBalances();
  }, []);

  useEffect(() => {
    // Update fee based on currency
    if (selectedCurrency === 'ETH') setFee(0.0021);
    else if (selectedCurrency === 'BTC') setFee(0.00005);
    else setFee(1.5);
  }, [selectedCurrency]);

  const loadBalances = async () => {
    const savedBalances = await walletStorage.getBalances();
    if (savedBalances) {
      setBalances(savedBalances);
    }
  };

  const handleContinue = async () => {
    // Validation
    if (!address.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'Please enter recipient address');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const amountNum = parseFloat(amount);
    if (amountNum > balances[selectedCurrency]) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    // Simulate validation
    setValidating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Address verification
    await new Promise(resolve => setTimeout(resolve, 600));
    
    setValidating(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Pass data to next screen
    router.push({
      pathname: '/send/confirm',
      params: {
        address,
        amount,
        currency: selectedCurrency,
        fee: fee.toString(),
      },
    });
  };

  const handleScanQR = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowScanner(true);
  };

  const handleQRScanned = async (scannedAddress: string) => {
    setAddress(scannedAddress);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handlePaste = async () => {
    // Mock paste - in real app would use Clipboard
    const mockAddress = '0x' + Array.from({length: 40}, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    setAddress(mockAddress);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const currentBalance = balances[selectedCurrency];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={24}
                color={COLORS.textPrimary}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Send {selectedCurrency}</Text>
            <View style={styles.placeholder} />
          </View>

          <View style={styles.content}>
            {/* Recipient Address */}
            <View style={styles.inputSection}>
              <Text style={styles.label}>Recipient Address</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="0x..."
                  placeholderTextColor={COLORS.textTertiary}
                  value={address}
                  onChangeText={setAddress}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <View style={styles.inputActions}>
                  <TouchableOpacity onPress={handlePaste} style={styles.inputButton}>
                    <MaterialCommunityIcons
                      name="content-paste"
                      size={20}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleScanQR} style={styles.inputButton}>
                    <MaterialCommunityIcons
                      name="qrcode-scan"
                      size={20}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Currency Selector */}
            <View style={styles.inputSection}>
              <Text style={styles.label}>Currency</Text>
              <View style={styles.currencySelector}>
                {(['ETH', 'BTC', 'USDT'] as Currency[]).map((currency) => (
                  <TouchableOpacity
                    key={currency}
                    style={[
                      styles.currencyButton,
                      selectedCurrency === currency && styles.currencyButtonActive,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedCurrency(currency);
                    }}
                    activeOpacity={0.7}
                  >
                    <CryptoIcon
                      currency={currency}
                      size={20}
                      color={undefined}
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

            {/* Amount */}
            <View style={styles.inputSection}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Amount</Text>
                <Text style={styles.balance}>
                  Balance: {formatCurrency(currentBalance, selectedCurrency)} {selectedCurrency}
                </Text>
              </View>
              <View style={styles.amountContainer}>
                <TextInput
                  style={styles.amountInput}
                  placeholder="0.00"
                  placeholderTextColor={COLORS.textTertiary}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="decimal-pad"
                />
                <TouchableOpacity
                  style={styles.maxButton}
                  onPress={() => {
                    setAmount(currentBalance.toString());
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={styles.maxButtonText}>MAX</Text>
                </TouchableOpacity>
              </View>
              {amount && (
                <Text style={styles.usdValue}>
                  ≈ ${(parseFloat(amount || '0') * EXCHANGE_RATES[selectedCurrency]).toFixed(2)}
                </Text>
              )}
            </View>

            {/* Fee */}
            <View style={styles.feeCard}>
              <View style={styles.feeRow}>
                <Text style={styles.feeLabel}>Network Fee</Text>
                <Text style={styles.feeValue}>
                  {fee} {selectedCurrency}
                </Text>
              </View>
              <View style={styles.feeRow}>
                <Text style={styles.feeLabel}>Total</Text>
                <Text style={styles.totalValue}>
                  {(parseFloat(amount || '0') + fee).toFixed(selectedCurrency === 'BTC' ? 5 : selectedCurrency === 'ETH' ? 4 : 2)} {selectedCurrency}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Continue Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.continueButton,
              (!address || !amount || validating) && styles.continueButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!address || !amount || validating}
            activeOpacity={0.8}
          >
            {validating ? (
              <>
                <ActivityIndicator color={COLORS.white} size="small" />
                <Text style={styles.continueButtonText}>Validating...</Text>
              </>
            ) : (
              <>
                <Text style={styles.continueButtonText}>Continue</Text>
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={20}
                  color={COLORS.white}
                />
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* QR Scanner Modal */}
      <QRScanner
        visible={showScanner}
        onClose={() => setShowScanner(false)}
        onScan={handleQRScanned}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
  },
  placeholder: {
    width: 40,
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.xl,
  },
  inputSection: {
    gap: SPACING.sm,
  },
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balance: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.md,
  },
  inputActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  inputButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencySelector: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  currencyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  currencyButtonActive: {
    backgroundColor: COLORS.primary + '20',
    borderColor: COLORS.primary,
  },
  currencyButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textSecondary,
  },
  currencyButtonTextActive: {
    color: COLORS.primary,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
  },
  amountInput: {
    flex: 1,
    fontSize: FONT_SIZES.xxl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.md,
  },
  maxButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  maxButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.white,
  },
  usdValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  feeCard: {
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feeLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  feeValue: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: FONT_WEIGHTS.medium,
  },
  totalValue: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHTS.bold,
  },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.white,
  },
});