import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Keys
const KEYS = {
  WALLET_ID: 'wallet_id',
  USER_NAME: 'user_name',
  BALANCES: 'balances',
  TRANSACTIONS: 'transactions',
  BIOMETRIC_SETUP: 'biometric_setup',
};

// In-memory fallback for web
const inMemoryStorage: { [key: string]: string } = {};

// Secure Store (for sensitive data)
export const secureStorage = {
  async save(key: string, value: string) {
    try {
      if (Platform.OS === 'web') {
        inMemoryStorage[key] = value;
      } else {
        await SecureStore.setItemAsync(key, value);
      }
    } catch (error) {
      console.error('SecureStore save error:', error);
      inMemoryStorage[key] = value; // Fallback
    }
  },
  
  async get(key: string): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        return inMemoryStorage[key] || null;
      }
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error('SecureStore get error:', error);
      return inMemoryStorage[key] || null; // Fallback
    }
  },
  
  async delete(key: string) {
    try {
      if (Platform.OS === 'web') {
        delete inMemoryStorage[key];
      } else {
        await SecureStore.deleteItemAsync(key);
      }
    } catch (error) {
      console.error('SecureStore delete error:', error);
      delete inMemoryStorage[key]; // Fallback
    }
  },
};

// Regular Storage
export const storage = {
  async save(key: string, value: any) {
    try {
      const jsonValue = JSON.stringify(value);
      if (Platform.OS === 'web') {
        inMemoryStorage[key] = jsonValue;
      } else {
        await AsyncStorage.setItem(key, jsonValue);
      }
    } catch (error) {
      console.error('Storage save error:', error);
      inMemoryStorage[key] = JSON.stringify(value); // Fallback
    }
  },
  
  async get(key: string): Promise<any> {
    try {
      let jsonValue;
      if (Platform.OS === 'web') {
        jsonValue = inMemoryStorage[key];
      } else {
        jsonValue = await AsyncStorage.getItem(key);
      }
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error('Storage get error:', error);
      const fallback = inMemoryStorage[key];
      return fallback ? JSON.parse(fallback) : null;
    }
  },
  
  async delete(key: string) {
    try {
      if (Platform.OS === 'web') {
        delete inMemoryStorage[key];
      } else {
        await AsyncStorage.removeItem(key);
      }
    } catch (error) {
      console.error('Storage delete error:', error);
      delete inMemoryStorage[key]; // Fallback
    }
  },
  
  async clear() {
    try {
      if (Platform.OS === 'web') {
        Object.keys(inMemoryStorage).forEach(key => delete inMemoryStorage[key]);
      } else {
        await AsyncStorage.clear();
      }
    } catch (error) {
      console.error('Storage clear error:', error);
      Object.keys(inMemoryStorage).forEach(key => delete inMemoryStorage[key]); // Fallback
    }
  },
};

// Wallet Storage Functions
export const walletStorage = {
  async initializeWallet() {
    const walletId = await secureStorage.get(KEYS.WALLET_ID);
    if (!walletId) {
      // Generate mock wallet address
      const newWalletId = '0x' + Array.from({length: 40}, () => 
        Math.floor(Math.random() * 16).toString(16)
      ).join('');
      await secureStorage.save(KEYS.WALLET_ID, newWalletId);
      await secureStorage.save(KEYS.USER_NAME, 'Mahi');
      await storage.save(KEYS.BIOMETRIC_SETUP, true);
      return newWalletId;
    }
    return walletId;
  },
  
  async getWalletAddress(): Promise<string> {
    return await secureStorage.get(KEYS.WALLET_ID) || '';
  },
  
  async getUserName(): Promise<string> {
    return await secureStorage.get(KEYS.USER_NAME) || 'Mahi';
  },
  
  async getBalances() {
    return await storage.get(KEYS.BALANCES);
  },
  
  async saveBalances(balances: any) {
    await storage.save(KEYS.BALANCES, balances);
  },
  
  async getTransactions() {
    return await storage.get(KEYS.TRANSACTIONS);
  },
  
  async saveTransactions(transactions: any[]) {
    await storage.save(KEYS.TRANSACTIONS, transactions);
  },
  
  async addTransaction(transaction: any) {
    const transactions = await this.getTransactions() || [];
    transactions.unshift(transaction);
    await this.saveTransactions(transactions);
  },
  
  async reset() {
    await secureStorage.delete(KEYS.WALLET_ID);
    await secureStorage.delete(KEYS.USER_NAME);
    await storage.delete(KEYS.BALANCES);
    await storage.delete(KEYS.TRANSACTIONS);
    await storage.delete(KEYS.BIOMETRIC_SETUP);
  },
};