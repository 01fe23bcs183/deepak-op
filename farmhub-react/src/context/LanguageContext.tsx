import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Supported languages
export const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
];

// Translation keys
type TranslationKey = 
  | 'home'
  | 'about'
  | 'services'
  | 'contact'
  | 'login'
  | 'logout'
  | 'profile'
  | 'dashboard'
  | 'devices'
  | 'crops'
  | 'alerts'
  | 'subscription'
  | 'kyc'
  | 'settings'
  | 'language'
  | 'welcome'
  | 'farmerProfile'
  | 'deviceSetup'
  | 'kycUpdate'
  | 'adminPanel'
  | 'users'
  | 'masterData'
  | 'analytics';

// Translations object
const translations: Record<string, Record<TranslationKey, string>> = {
  en: {
    home: 'Home',
    about: 'About',
    services: 'Services',
    contact: 'Contact',
    login: 'Login',
    logout: 'Logout',
    profile: 'Profile',
    dashboard: 'Dashboard',
    devices: 'Devices',
    crops: 'Crops',
    alerts: 'Alerts',
    subscription: 'Subscription',
    kyc: 'KYC',
    settings: 'Settings',
    language: 'Language',
    welcome: 'Welcome',
    farmerProfile: 'Farmer Profile',
    deviceSetup: 'Device Setup',
    kycUpdate: 'KYC Update',
    adminPanel: 'Admin Panel',
    users: 'Users',
    masterData: 'Master Data',
    analytics: 'Analytics',
  },
  hi: {
    home: 'होम',
    about: 'हमारे बारे में',
    services: 'सेवाएं',
    contact: 'संपर्क',
    login: 'लॉगिन',
    logout: 'लॉगआउट',
    profile: 'प्रोफ़ाइल',
    dashboard: 'डैशबोर्ड',
    devices: 'उपकरण',
    crops: 'फसलें',
    alerts: 'अलर्ट',
    subscription: 'सदस्यता',
    kyc: 'केवाईसी',
    settings: 'सेटिंग्स',
    language: 'भाषा',
    welcome: 'स्वागत है',
    farmerProfile: 'किसान प्रोफ़ाइल',
    deviceSetup: 'डिवाइस सेटअप',
    kycUpdate: 'केवाईसी अपडेट',
    adminPanel: 'एडमिन पैनल',
    users: 'उपयोगकर्ता',
    masterData: 'मास्टर डेटा',
    analytics: 'विश्लेषण',
  },
  kn: {
    home: 'ಮುಖಪುಟ',
    about: 'ನಮ್ಮ ಬಗ್ಗೆ',
    services: 'ಸೇವೆಗಳು',
    contact: 'ಸಂಪರ್ಕ',
    login: 'ಲಾಗಿನ್',
    logout: 'ಲಾಗ್ಔಟ್',
    profile: 'ಪ್ರೊಫೈಲ್',
    dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    devices: 'ಸಾಧನಗಳು',
    crops: 'ಬೆಳೆಗಳು',
    alerts: 'ಎಚ್ಚರಿಕೆಗಳು',
    subscription: 'ಚಂದಾದಾರಿಕೆ',
    kyc: 'ಕೆವೈಸಿ',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    language: 'ಭಾಷೆ',
    welcome: 'ಸ್ವಾಗತ',
    farmerProfile: 'ರೈತ ಪ್ರೊಫೈಲ್',
    deviceSetup: 'ಸಾಧನ ಸೆಟಪ್',
    kycUpdate: 'ಕೆವೈಸಿ ಅಪ್‌ಡೇಟ್',
    adminPanel: 'ನಿರ್ವಾಹಕ ಪ್ಯಾನಲ್',
    users: 'ಬಳಕೆದಾರರು',
    masterData: 'ಮಾಸ್ಟರ್ ಡೇಟಾ',
    analytics: 'ವಿಶ್ಲೇಷಣೆ',
  },
  te: {
    home: 'హోమ్',
    about: 'మా గురించి',
    services: 'సేవలు',
    contact: 'సంప్రదించండి',
    login: 'లాగిన్',
    logout: 'లాగౌట్',
    profile: 'ప్రొఫైల్',
    dashboard: 'డాష్‌బోర్డ్',
    devices: 'పరికరాలు',
    crops: 'పంటలు',
    alerts: 'హెచ్చరికలు',
    subscription: 'సభ్యత్వం',
    kyc: 'కేవైసీ',
    settings: 'సెట్టింగ్‌లు',
    language: 'భాష',
    welcome: 'స్వాగతం',
    farmerProfile: 'రైతు ప్రొఫైల్',
    deviceSetup: 'పరికర సెటప్',
    kycUpdate: 'కేవైసీ అప్‌డేట్',
    adminPanel: 'అడ్మిన్ ప్యానెల్',
    users: 'వినియోగదారులు',
    masterData: 'మాస్టర్ డేటా',
    analytics: 'విశ్లేషణ',
  },
  ta: {
    home: 'முகப்பு',
    about: 'எங்களைப் பற்றி',
    services: 'சேவைகள்',
    contact: 'தொடர்பு',
    login: 'உள்நுழைவு',
    logout: 'வெளியேறு',
    profile: 'சுயவிவரம்',
    dashboard: 'டாஷ்போர்டு',
    devices: 'சாதனங்கள்',
    crops: 'பயிர்கள்',
    alerts: 'எச்சரிக்கைகள்',
    subscription: 'சந்தா',
    kyc: 'கேஒய்சி',
    settings: 'அமைப்புகள்',
    language: 'மொழி',
    welcome: 'வரவேற்பு',
    farmerProfile: 'விவசாயி சுயவிவரம்',
    deviceSetup: 'சாதன அமைப்பு',
    kycUpdate: 'கேஒய்சி புதுப்பிப்பு',
    adminPanel: 'நிர்வாக பேனல்',
    users: 'பயனர்கள்',
    masterData: 'மாஸ்டர் தரவு',
    analytics: 'பகுப்பாய்வு',
  },
  mr: {
    home: 'मुख्यपृष्ठ',
    about: 'आमच्याबद्दल',
    services: 'सेवा',
    contact: 'संपर्क',
    login: 'लॉगिन',
    logout: 'लॉगआउट',
    profile: 'प्रोफाइल',
    dashboard: 'डॅशबोर्ड',
    devices: 'उपकरणे',
    crops: 'पिके',
    alerts: 'सूचना',
    subscription: 'सदस्यता',
    kyc: 'केवायसी',
    settings: 'सेटिंग्ज',
    language: 'भाषा',
    welcome: 'स्वागत',
    farmerProfile: 'शेतकरी प्रोफाइल',
    deviceSetup: 'डिव्हाइस सेटअप',
    kycUpdate: 'केवायसी अपडेट',
    adminPanel: 'प्रशासक पॅनेल',
    users: 'वापरकर्ते',
    masterData: 'मास्टर डेटा',
    analytics: 'विश्लेषण',
  },
};

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: TranslationKey) => string;
  languages: typeof LANGUAGES;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>(() => {
    const savedLang = localStorage.getItem('language');
    return savedLang || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: string) => {
    if (LANGUAGES.some(l => l.code === lang)) {
      setLanguageState(lang);
    }
  };

  const t = (key: TranslationKey): string => {
    return translations[language]?.[key] || translations['en'][key] || key;
  };

  const value = {
    language,
    setLanguage,
    t,
    languages: LANGUAGES,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default LanguageContext;
