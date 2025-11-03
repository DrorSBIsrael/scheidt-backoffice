// src/utils/setupUsers.js
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

// 🔴 ערוך את הרשימה הזו עם הטכנאים האמיתיים שלך
const technicians = [
  {
    employeeNumber: '001',
    idNumber: '025371790',
    name: 'דרור פרינץ',
    phone: '054-5484210',
    email: 'Dror@sbparking.co.il', // המייל האמיתי שלו (אופציונלי)
  },
  {
    employeeNumber: '005',
    idNumber: '040974826',
    name: 'פזרקן יעקב',
    phone: '054-3084210',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '008',
    idNumber: '038376844',
    name: 'שוקרון דוד',
    phone: '054-7584210',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '034',
    idNumber: '301519476',
    name: 'חסיד שי',
    phone: '053-8666073',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '017',
    idNumber: '053000295',
    name: 'שאלתיאל רועי',
    phone: '050-7305756',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '035',
    idNumber: '305558041',
    name: 'אמסלם ניר',
    phone: '054-4848064',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '025',
    idNumber: '021633730',
    name: 'לחמי יובל',
    phone: '050-9491014',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '039',
    idNumber: '209138544',
    name: 'חנן אוראל',
    phone: '052-8326456',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '011',
    idNumber: '040971154',
    name: 'אזיקאל אורן',
    phone: '054-2528421',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '047',
    idNumber: '315287540',
    name: 'חברה אשר',
    phone: '054-7205141',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '046',
    idNumber: '314715822',
    name: 'זנגי אור',
    phone: '054-6693382',
    email: 'Office@sbcloud.co.il',
  },
  {
    employeeNumber: '049',
    idNumber: '203972328',
    name: ' ציון אריאל',
    phone: '050-4736473',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '048',
    idNumber: '313652786',
    name: 'שייב גנדי',
    phone: '053-3855552',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '050',
    idNumber: '325363919',
    name: 'עילי ארגמן',
    phone: '053-3361570',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '051',
    idNumber: '01234567',
    name: 'טכנאי 1',
    phone: '054-1234567',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '052',
    idNumber: '01234567',
    name: 'טכנאי 2',
    phone: '054-1234567',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '053',
    idNumber: '01234567',
    name: 'טכנאי 3',
    phone: '054-1234567',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '054',
    idNumber: '01234567',
    name: 'טכנאי 4',
    phone: '054-1234567',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '055',
    idNumber: '01234567',
    name: 'טכנאי 5',
    phone: '054-1234567',
    email: 'service@sbcloud.co.il',
  },
  {
    employeeNumber: '056',
    idNumber: '01234567',
    name: 'טכנאי 6',
    phone: '054-1234567',
    email: 'service@sbcloud.co.il',
  },
  // ⬆️ הוסף כאן את כל הטכנאים שלך
];

export const setupAllUsers = async () => {
  const results = [];
  
  for (const tech of technicians) {
    try {
      // 1. צור משתמש התחברות (לא מייל אמיתי!)
      const loginEmail = `emp${tech.employeeNumber}@scheidt.local`;
      
      await createUserWithEmailAndPassword(auth, loginEmail, tech.idNumber);
      
      // 2. שמור את הפרטים בFirestore
      await setDoc(doc(db, 'users', tech.employeeNumber), {
        employeeNumber: tech.employeeNumber,
        idNumber: tech.idNumber,
        name: tech.name,
        role: 'technician',
        phone: tech.phone,
        email: tech.email,
        createdAt: new Date().toISOString(),
      });
      
      results.push({
        success: true,
        employeeNumber: tech.employeeNumber,
        name: tech.name,
        loginEmail: loginEmail,
        password: tech.idNumber,
      });
      
      console.log(`✅ ${tech.name} - נוצר בהצלחה`);
      
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        console.log(`⚠️ ${tech.name} - כבר קיים במערכת`);
      } else {
        console.error(`❌ ${tech.name} - שגיאה:`, error.message);
      }
      
      results.push({
        success: false,
        employeeNumber: tech.employeeNumber,
        name: tech.name,
        error: error.message,
      });
    }
  }
  
  return results;
};