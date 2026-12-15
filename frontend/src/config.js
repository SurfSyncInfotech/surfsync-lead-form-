import {
  LuBuilding2, LuShoppingCart, LuRocket, LuCode, LuRefreshCw, LuSmartphone, LuGlobe, LuLightbulb,
  LuWrench, LuWallet, LuGem, LuTrophy, LuCrown, LuZap, LuCalendarDays, LuCalendarRange, LuSearch,
  LuSprout, LuCompass, LuLayoutTemplate,
} from 'react-icons/lu';
import { FaAndroid, FaApple } from 'react-icons/fa6';

export const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
export const VIDEO_URL = import.meta.env.VITE_VIDEO_URL || '';

// Enquiries are sent to this WhatsApp number (country code first, digits only)
export const WHATSAPP_NUMBER = '919431856053';
// The budget choices in words, for the read-aloud voice (same order as BUDGETS)
export const BUDGET_SPOKEN = ['25 thousand to 50 thousand rupees', '50 thousand to 1 lakh rupees', '1 lakh to 3 lakh rupees', '3 lakh rupees and above'];

export const SERVICES = { options: ['Website Development', 'App Development'], icons: [LuGlobe, LuSmartphone],
  hints: ['Business sites, stores, landing pages, web apps', 'Android, iOS, cross-platform apps and MVPs'] };
export const BUDGETS = { options: ['₹25,000 – ₹50,000', '₹50,000 – ₹1,00,000', '₹1,00,000 – ₹3,00,000', '₹3,00,000+'],
  icons: [LuWallet, LuGem, LuTrophy, LuCrown] };
export const TIMELINES = { options: ['Immediately', 'Within 2–4 weeks', 'Within 1–3 months', 'Just exploring options'],
  icons: [LuZap, LuCalendarDays, LuCalendarRange, LuSearch] };
export const EXISTING = { options: ['Yes, I need improvements', 'No, I want to build from scratch', 'I have an idea and need guidance'],
  icons: [LuWrench, LuSprout, LuCompass] };

export const TYPES = {
  website: {
    title: 'What type of website are you looking to build?',
    options: ['Business Website', 'E-commerce Website', 'Landing Page', 'Custom Web Application', 'Redesign Existing Website'],
    icons: [LuBuilding2, LuShoppingCart, LuLayoutTemplate, LuCode, LuRefreshCw],
  },
  app: {
    title: 'What type of app do you want to develop?',
    options: ['Android App', 'iOS App', 'Android and iOS App', 'Web App', 'MVP / I have an app idea', 'Improve My Existing App'],
    icons: [FaAndroid, FaApple, LuSmartphone, LuGlobe, LuLightbulb, LuWrench],
  },
};
export const EXISTING_TITLE = {
  website: 'Do you already have a website?',
  app: 'Do you already have an app?',
  both: 'Do you already have a website or an app?',
};
