// src/screens/LoginScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

export default function LoginScreen({ navigation }) {
  const [employeeNumber, setEmployeeNumber] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // בדיקות תקינות
    if (!employeeNumber || !idNumber) {
      Alert.alert('שגיאה', 'נא למלא את כל השדות');
      return;
    }

    if (idNumber.length !== 9) {
      Alert.alert('שגיאה', 'תעודת זהות חייבת להכיל 9 ספרות');
      return;
    }

    setLoading(true);

    try {
      // נסה למצוא את המשתמש בFirestore
      const userDoc = await getDoc(doc(db, 'users', employeeNumber));
      
      if (!userDoc.exists()) {
        Alert.alert('שגיאה', 'מספר עובד לא נמצא במערכת');
        setLoading(false);
        return;
      }

      const userData = userDoc.data();
      
      // בדוק תעודת זהות (בייצור זה יהיה מוצפן)
      if (userData.idNumber !== idNumber) {
        Alert.alert('שגיאה', 'תעודת זהות שגויה');
        setLoading(false);
        return;
      }

      // התחבר ל-Firebase Auth
      const email = `emp${employeeNumber}@scheidt.local`;
      await signInWithEmailAndPassword(auth, email, idNumber);

      // מעבר למסך הראשי
      navigation.replace('Main');

    } catch (error) {
      console.error('Login error:', error);
      
      // אם המשתמש לא קיים ב-Auth, צור אותו
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        Alert.alert('שגיאה', 'פרטי התחברות שגויים. נא לפנות למנהל.');
      } else {
        Alert.alert('שגיאה', 'התרחשה שגיאה בהתחברות');
      }
    }

    setLoading(false);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.logoContainer}>
        <Text style={styles.companyName}>שיידט את בכמן ישראל</Text>
        <Text style={styles.appName}>Back Office</Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.label}>מספר עובד</Text>
        <TextInput
          style={styles.input}
          placeholder="הכנס מספר עובד"
          value={employeeNumber}
          onChangeText={setEmployeeNumber}
          keyboardType="numeric"
          maxLength={4}
          textAlign="right"
        />

        <Text style={styles.label}>תעודת זהות</Text>
        <TextInput
          style={styles.input}
          placeholder="הכנס תעודת זהות"
          value={idNumber}
          onChangeText={setIdNumber}
          keyboardType="numeric"
          maxLength={9}
          secureTextEntry
          textAlign="right"
        />

        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>כניסה</Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>גרסה 1.0.0</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  companyName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 8,
  },
  appName: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'right',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 20,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  button: {
    backgroundColor: '#007AFF',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: '#999',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  version: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
    fontSize: 12,
  },
});