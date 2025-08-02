import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Dimensions,
  ScrollView,
  Button,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { api } from '../services/api';
import axios from 'axios';
import { LineChart } from 'react-native-chart-kit';
import { useTypedNavigation } from '../navigation/useTypedNavigation';

interface Stats {
  total: number;
  failed: number;
  today: number;
}

const DashboardScreen = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const navigation = useTypedNavigation();

  const fetchStats = async () => {
    try {
      const token = await SecureStore.getItemAsync('token');
      const response = await api.get('/payments/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        Alert.alert('Error fetching stats', error.response?.data?.message || 'Axios error');
      } else if (error instanceof Error) {
        Alert.alert('Error fetching stats', error.message);
      } else {
        Alert.alert('Unknown error fetching stats');
      }
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const screenWidth = Dimensions.get('window').width;

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: [200, 450, 300, 500, 700, 350, 600],
        color: () => '#4e73df',
      },
    ],
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Dashboard</Text>

      {stats ? (
        <>
          <Text style={styles.stat}>Total Payments: {stats.total}</Text>
          <Text style={styles.stat}>Failed Payments: {stats.failed}</Text>
          <Text style={styles.stat}>Today’s Payments: {stats.today}</Text>
        </>
      ) : (
        <Text>Loading stats...</Text>
      )}

      <Text style={styles.chartTitle}>Revenue (Last 7 Days)</Text>
      <LineChart
        data={chartData}
        width={screenWidth - 32}
        height={220}
        chartConfig={{
          backgroundGradientFrom: '#f1f1f1',
          backgroundGradientTo: '#ffffff',
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(78, 115, 223, ${opacity})`,
          labelColor: () => '#333',
          propsForDots: {
            r: '4',
            strokeWidth: '2',
            stroke: '#4e73df',
          },
        }}
        style={styles.chart}
      />

      <View style={{ marginTop: 20 }}>
        <Button title="View Transactions" onPress={() => navigation.navigate('Transactions')} />
      </View>
      <View style={{ marginTop: 12 }}>
        <Button title="Add New Payment" onPress={() => navigation.navigate('AddPayment')} />
      </View>

    </ScrollView>
  );
};

export default DashboardScreen;

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 50,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 26,
    marginBottom: 24,
    fontWeight: '600',
  },
  stat: {
    fontSize: 18,
    marginBottom: 8,
  },
  chartTitle: {
    fontSize: 18,
    marginTop: 24,
    marginBottom: 12,
    fontWeight: '500',
  },
  chart: {
    borderRadius: 10,
  },
});
