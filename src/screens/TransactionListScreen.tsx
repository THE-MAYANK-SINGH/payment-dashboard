import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { api } from '../services/api';
import axios from 'axios';

interface Payment {
  id: number;
  amount: number;
  receiver: string;
  status: 'success' | 'failed' | 'pending';
  method: 'upi' | 'card' | 'netbanking';
  createdAt: string;
}

const TransactionListScreen = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      const token = await SecureStore.getItemAsync('token');
      const response = await api.get('/payments', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setPayments(response.data);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        Alert.alert('Error fetching payments', error.response?.data?.message || 'Axios error');
      } else if (error instanceof Error) {
        Alert.alert('Error fetching payments', error.message);
      } else {
        Alert.alert('Unknown error fetching payments');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const renderItem = ({ item }: { item: Payment }) => (
    <View style={styles.card}>
      <Text style={styles.receiver}>{item.receiver}</Text>
      <Text>₹{item.amount} • {item.method.toUpperCase()}</Text>
      <Text style={[styles.status, styles[item.status]]}>
        {item.status.toUpperCase()}
      </Text>
      <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>All Transactions</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#4e73df" />
      ) : (
        <FlatList
          data={payments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}
    </View>
  );
};

export default TransactionListScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 22,
    marginBottom: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  card: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    backgroundColor: '#f9f9f9',
  },
  receiver: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 4,
  },
  status: {
    marginTop: 6,
    fontWeight: 'bold',
  },
  success: {
    color: 'green',
  },
  failed: {
    color: 'red',
  },
  pending: {
    color: 'orange',
  },
  date: {
    marginTop: 4,
    fontSize: 12,
    color: '#666',
  },
});
