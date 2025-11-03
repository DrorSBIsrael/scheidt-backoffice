// src/screens/MainScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { auth, db } from '../config/firebase';
import { signOut } from 'firebase/auth';
import { collection, addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore';
import * as Location from 'expo-location';

export default function MainScreen({ navigation }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [workStatus, setWorkStatus] = useState('notStarted'); // notStarted, working, break
  const [currentCustomer, setCurrentCustomer] = useState(null);
  const [todayReport, setTodayReport] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUserData();
    requestLocationPermission();
    loadTodayReport();
  }, []);

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('שגיאה', 'האפליקציה צריכה הרשאת מיקום כדי לעבוד');
      return;
    }
    getCurrentLocation();
  };

  const getCurrentLocation = async () => {
    try {
      const loc = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    } catch (error) {
      console.error('Location error:', error);
    }
  };

  const loadUserData = async () => {
    const user = auth.currentUser;
    if (user) {
      // חלץ מספר עובד מהאימייל
      const empNumber = user.email.split('@')[0].replace('emp', '');
      setCurrentUser({ employeeNumber: empNumber, email: user.email });
    }
  };

  const loadTodayReport = async () => {
    try {
      const user = auth.currentUser;
      const empNumber = user.email.split('@')[0].replace('emp', '');
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const q = query(
        collection(db, 'timeReports'),
        where('userId', '==', empNumber),
        where('date', '>=', Timestamp.fromDate(today))
      );
      
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const report = querySnapshot.docs[0].data();
        setTodayReport({ id: querySnapshot.docs[0].id, ...report });
        
        // עדכן את הסטטוס לפי הדיווח
        if (report.endTime) {
          setWorkStatus('ended');
        } else if (report.events && report.events.length > 0) {
          setWorkStatus('working');
          const lastEvent = report.events[report.events.length - 1];
          if (lastEvent.to) {
            setCurrentCustomer(lastEvent.to);
          }
        }
      }
    } catch (error) {
      console.error('Load report error:', error);
    }
  };

  const handleStartWork = async () => {
    if (!location) {
      Alert.alert('שגיאה', 'לא ניתן לקבל מיקום. ודא שה-GPS פועל');
      return;
    }

    setLoading(true);
    
    try {
      const user = auth.currentUser;
      const empNumber = user.email.split('@')[0].replace('emp', '');
      
      const newReport = {
        userId: empNumber,
        date: Timestamp.now(),
        startTime: new Date().toISOString(),
        startLocation: location,
        events: [{
          type: 'start',
          customer: 'משרד', // ברירת מחדל
          time: new Date().toISOString(),
          location: location,
        }],
        status: 'active',
      };
      
      const docRef = await addDoc(collection(db, 'timeReports'), newReport);
      
      setTodayReport({ id: docRef.id, ...newReport });
      setWorkStatus('working');
      setCurrentCustomer('משרד');
      
      Alert.alert('הצלחה', 'יום עבודה התחיל בהצלחה');
      
    } catch (error) {
      console.error('Start work error:', error);
      Alert.alert('שגיאה', 'לא ניתן להתחיל יום עבודה');
    }
    
    setLoading(false);
  };

  const handleMoveToCustomer = () => {
    navigation.navigate('SelectCustomer', {
      onSelect: (customer) => {
        // נטפל בזה בשלב הבא
        Alert.alert('בפיתוח', 'מעבר ללקוח: ' + customer);
      }
    });
  };

  const handleEndWork = async () => {
    Alert.alert(
      'סיום עבודה',
      'האם אתה בטוח שברצונך לסיים את יום העבודה?',
      [
        { text: 'ביטול', style: 'cancel' },
        { 
          text: 'סיים', 
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            // כאן נוסיף את הלוגיקה לסיום עבודה
            setWorkStatus('ended');
            Alert.alert('הצלחה', 'יום עבודה הסתיים');
            setLoading(false);
          }
        },
      ]
    );
  };

  const handleLogout = async () => {
    Alert.alert(
      'יציאה',
      'האם אתה בטוח שברצונך להתנתק?',
      [
        { text: 'ביטול', style: 'cancel' },
        { 
          text: 'התנתק', 
          onPress: async () => {
            await signOut(auth);
            navigation.replace('Login');
          }
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>יציאה</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>דיווח שעות</Text>
          <Text style={styles.headerSubtitle}>
            עובד מספר: {currentUser?.employeeNumber}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* מצב נוכחי */}
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>מצב נוכחי:</Text>
          <Text style={[styles.statusValue, getStatusStyle(workStatus)]}>
            {getStatusText(workStatus)}
          </Text>
          
          {currentCustomer && (
            <View style={styles.currentCustomerContainer}>
              <Text style={styles.currentCustomerLabel}>לקוח נוכחי:</Text>
              <Text style={styles.currentCustomerValue}>{currentCustomer}</Text>
            </View>
          )}
        </View>

        {/* כפתורי פעולה */}
        <View style={styles.actionsContainer}>
          {workStatus === 'notStarted' && (
            <TouchableOpacity 
              style={[styles.actionButton, styles.startButton]}
              onPress={handleStartWork}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.actionButtonText}>התחל עבודה</Text>
                  <Text style={styles.actionButtonSubtext}>יום עבודה חדש</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {workStatus === 'working' && (
            <>
              <TouchableOpacity 
                style={[styles.actionButton, styles.moveButton]}
                onPress={handleMoveToCustomer}
              >
                <Text style={styles.actionButtonText}>מעבר ללקוח</Text>
                <Text style={styles.actionButtonSubtext}>דווח הגעה ללקוח חדש</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionButton, styles.endButton]}
                onPress={handleEndWork}
              >
                <Text style={styles.actionButtonText}>סיום עבודה</Text>
                <Text style={styles.actionButtonSubtext}>סיים את יום העבודה</Text>
              </TouchableOpacity>
            </>
          )}

          {workStatus === 'ended' && (
            <View style={styles.endedContainer}>
              <Text style={styles.endedText}>✓ יום העבודה הסתיים</Text>
              <Text style={styles.endedSubtext}>נתראה מחר!</Text>
            </View>
          )}
        </View>

        {/* כפתורי ניווט למודולים אחרים */}
        <View style={styles.modulesContainer}>
          <TouchableOpacity 
            style={styles.moduleButton}
            onPress={() => navigation.navigate('ServiceReport')}
          >
            <Text style={styles.moduleIcon}>📝</Text>
            <Text style={styles.moduleText}>דוח שירות</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.moduleButton}
            onPress={() => navigation.navigate('Inventory')}
          >
            <Text style={styles.moduleIcon}>📦</Text>
            <Text style={styles.moduleText}>ניהול מלאי</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.moduleButton}
            onPress={() => Alert.alert('בפיתוח', 'צ׳אט פנימי יהיה זמין בקרוב')}
          >
            <Text style={styles.moduleIcon}>💬</Text>
            <Text style={styles.moduleText}>צ׳אט</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const getStatusText = (status) => {
  switch (status) {
    case 'notStarted': return 'טרם החל';
    case 'working': return 'בעבודה';
    case 'ended': return 'הסתיים';
    default: return 'לא ידוע';
  }
};

const getStatusStyle = (status) => {
  switch (status) {
    case 'notStarted': return { color: '#999' };
    case 'working': return { color: '#4CAF50' };
    case 'ended': return { color: '#2196F3' };
    default: return { color: '#999' };
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 50,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoutButton: {
    padding: 8,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'right',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e3f2fd',
    textAlign: 'right',
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusLabel: {
    fontSize: 16,
    color: '#666',
    textAlign: 'right',
    marginBottom: 8,
  },
  statusValue: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  currentCustomerContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  currentCustomerLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right',
    marginBottom: 4,
  },
  currentCustomerValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'right',
  },
  actionsContainer: {
    marginBottom: 20,
  },
  actionButton: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  moveButton: {
    backgroundColor: '#FF9800',
  },
  endButton: {
    backgroundColor: '#f44336',
  },
  actionButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  actionButtonSubtext: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    opacity: 0.9,
  },
  endedContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  endedText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 8,
  },
  endedSubtext: {
    fontSize: 16,
    color: '#666',
  },
  modulesContainer: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
  },
  moduleButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  moduleIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  moduleText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
});