// src/screens/AddPaymentScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

import * as SecureStore from 'expo-secure-store';
import { api } from '../services/api';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';

const AddPaymentScreen = () => {
  const [amount, setAmount] = useState('');
  const [receiver, setReceiver] = useState('');
  const [method, setMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [status, setStatus] = useState<'success' | 'failed' | 'pending'>('pending');

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handleSubmit = async () => {
    if (!amount || !receiver) {
      Alert.alert('Please fill all fields');
      return;
    }

    try {
      const token = await SecureStore.getItemAsync('token');

      await api.post(
        '/payments',
        { amount: Number(amount), receiver, method, status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Payment added successfully');
      navigation.navigate('Dashboard');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        Alert.alert('Error', error.response?.data?.message || 'Axios error');
      } else if (error instanceof Error) {
        Alert.alert('Error', error.message);
      } else {
        Alert.alert('Unknown error occurred');
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Payment</Text>

      <TextInput
        style={styles.input}
        placeholder="Amount"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />

      <TextInput
        style={styles.input}
        placeholder="Receiver"
        value={receiver}
        onChangeText={setReceiver}
      />

      <Text style={styles.label}>Method</Text>
      <Picker selectedValue={method} onValueChange={(itemValue) => setMethod(itemValue)}>
        <Picker.Item label="UPI" value="upi" />
        <Picker.Item label="Card" value="card" />
        <Picker.Item label="Netbanking" value="netbanking" />
      </Picker>

      <Text style={styles.label}>Status</Text>
      <Picker selectedValue={status} onValueChange={(itemValue) => setStatus(itemValue)}>
        <Picker.Item label="Pending" value="pending" />
        <Picker.Item label="Success" value="success" />
        <Picker.Item label="Failed" value="failed" />
      </Picker>

      <Button title="Add Payment" onPress={handleSubmit} />
    </View>
  );
};

export default AddPaymentScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 16,
    padding: 12,
    borderRadius: 6,
  },
  label: {
    marginTop: 12,
    fontWeight: '500',
  },
});
