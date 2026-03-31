import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Currency } from '../utils/mockData';
import { COLORS } from '../constants/theme';

type Props = {
  currency: Currency;
  size?: number;
  color?: string;
};

export default function CryptoIcon({ currency, size = 24, color }: Props) {
  const getIconConfig = () => {
    switch (currency) {
      case 'BTC':
        return { name: 'bitcoin', color: color || '#F7931A' };
      case 'ETH':
        return { name: 'ethereum', color: color || '#627EEA' };
      case 'USDT':
        return { name: 'currency-usd', color: color || '#26A17B' };
      default:
        return { name: 'currency-usd', color: color || COLORS.textSecondary };
    }
  };

  const { name, color: iconColor } = getIconConfig();

  return (
    <MaterialCommunityIcons
      name={name as any}
      size={size}
      color={iconColor}
    />
  );
}