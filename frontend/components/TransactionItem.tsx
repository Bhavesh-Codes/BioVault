import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../constants/theme';
import { Transaction } from '../utils/mockData';
import { formatCurrency, timeAgo, truncateAddress } from '../utils/mockData';
import CryptoIcon from './CryptoIcon';

type Props = {
  transaction: Transaction;
  onPress?: () => void;
};

export default function TransactionItem({ transaction, onPress }: Props) {
  const isSent = transaction.type === 'sent';
  const iconName = isSent ? 'arrow-up' : 'arrow-down';
  const iconBgColor = isSent ? COLORS.error + '20' : COLORS.success + '20';
  const iconColor = isSent ? COLORS.error : COLORS.success;
  const amountPrefix = isSent ? '-' : '+';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Left side: Crypto icon + Arrow */}
      <View style={styles.leftSection}>
        <View style={styles.iconStack}>
          <View style={styles.cryptoIconContainer}>
            <CryptoIcon currency={transaction.currency} size={24} />
          </View>
          <View style={[styles.arrowBadge, { backgroundColor: iconBgColor }]}>
            <MaterialCommunityIcons name={iconName} size={14} color={iconColor} />
          </View>
        </View>
      </View>
      
      {/* Middle: Transaction info */}
      <View style={styles.infoContainer}>
        <Text style={styles.type}>
          {isSent ? 'Sent' : 'Received'} {transaction.currency}
        </Text>
        <Text style={styles.address}>{truncateAddress(transaction.address)}</Text>
        <View style={styles.bottomRow}>
          <Text style={styles.time}>{timeAgo(transaction.timestamp)}</Text>
          <View style={[styles.statusBadge, { 
            backgroundColor: transaction.status === 'completed' ? COLORS.success + '15' : COLORS.warning + '15' 
          }]}>
            <View style={[styles.statusDot, {
              backgroundColor: transaction.status === 'completed' ? COLORS.success : COLORS.warning
            }]} />
            <Text style={[styles.statusText, { 
              color: transaction.status === 'completed' ? COLORS.success : COLORS.warning 
            }]}>
              {transaction.status}
            </Text>
          </View>
        </View>
      </View>
      
      {/* Right side: Amount */}
      <View style={styles.amountContainer}>
        <Text style={[styles.amount, { color: iconColor }]}>
          {amountPrefix}{formatCurrency(transaction.amount, transaction.currency)}
        </Text>
        <Text style={styles.currency}>{transaction.currency}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.md,
  },
  leftSection: {
    position: 'relative',
  },
  iconStack: {
    width: 48,
    height: 48,
    position: 'relative',
  },
  cryptoIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.cardElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  arrowBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.card,
  },
  infoContainer: {
    flex: 1,
    gap: 4,
  },
  type: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.textPrimary,
  },
  address: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  time: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.medium,
    textTransform: 'capitalize',
  },
  amountContainer: {
    alignItems: 'flex-end',
    gap: 2,
  },
  amount: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
  },
  currency: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHTS.medium,
  },
});