// src/screens/SetupScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { setupAllUsers } from '../utils/setupUsers';

export default function SetupScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const handleSetup = async () => {
    setLoading(true);
    const setupResults = await setupAllUsers();
    setResults(setupResults);
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔧 הגדרת משתמשים</Text>
        <Text style={styles.subtitle}>הרץ פעם אחת בלבד!</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            ⚠️ הסקריפט הזה יוצר חשבונות התחברות לכל הטכנאים.{'\n\n'}
            
            📝 לפני שמריצים:{'\n'}
            1. ערוך את הקובץ src/utils/setupUsers.js{'\n'}
            2. הוסף את כל הטכנאים שלך{'\n'}
            3. לחץ על הכפתור למטה{'\n\n'}
            
            ✅ כל טכנאי יקבל:{'\n'}
            • מייל התחברות: emp001@scheidt.local{'\n'}
            • סיסמה: תעודת הזהות שלו
          </Text>
        </View>

        {!loading && results.length === 0 && (
          <TouchableOpacity style={styles.button} onPress={handleSetup}>
            <Text style={styles.buttonText}>צור את כל המשתמשים</Text>
          </TouchableOpacity>
        )}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>יוצר משתמשים...</Text>
          </View>
        )}

        {results.length > 0 && (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsTitle}>תוצאות:</Text>
            {results.map((result, index) => (
              <View
                key={index}
                style={[
                  styles.resultItem,
                  result.success ? styles.success : styles.error,
                ]}
              >
                <Text style={styles.resultName}>
                  {result.success ? '✅' : '❌'} {result.name}
                </Text>
                {result.success && (
                  <>
                    <Text style={styles.resultDetail}>
                      מייל: {result.loginEmail}
                    </Text>
                    <Text style={styles.resultDetail}>
                      סיסמה: {result.password}
                    </Text>
                  </>
                )}
                {!result.success && (
                  <Text style={styles.resultError}>{result.error}</Text>
                )}
              </View>
            ))}
            
            <TouchableOpacity
              style={styles.doneButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.buttonText}>סיום</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#e3f2fd',
    textAlign: 'center',
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  infoBox: {
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'right',
    lineHeight: 22,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  doneButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  resultsContainer: {
    marginTop: 20,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'right',
  },
  resultItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 2,
  },
  success: {
    borderColor: '#4CAF50',
  },
  error: {
    borderColor: '#f44336',
  },
  resultName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'right',
  },
  resultDetail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'right',
  },
  resultError: {
    fontSize: 14,
    color: '#f44336',
    marginTop: 4,
    textAlign: 'right',
  },
});