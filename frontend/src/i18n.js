import { createContext, useContext } from 'react';

// Only what is SHOWN and SPOKEN is translated. Saved answers (CRM, database, WhatsApp) stay in English.
const HI = {
  // header
  'Free & confidential': 'मुफ़्त और गोपनीय',
  'Listen': 'सुनें',
  'This device has no Hindi voice.': 'इस डिवाइस में हिंदी आवाज़ नहीं है।',

  // welcome screen
  'Hi there!': 'नमस्ते!',
  'Have an idea for a website or an app? Tell us about it, and our team will help you plan it.': 'वेबसाइट या ऐप का कोई आइडिया है? हमें बताइए, हमारी टीम योजना बनाने में आपकी मदद करेगी।',
  'Answer a few easy questions': 'कुछ आसान सवालों के जवाब दें',
  'Speak or type your idea': 'अपना आइडिया बोलें या लिखें',
  'Pick a time for our call': 'कॉल के लिए समय चुनें',
  "Let's begin": 'शुरू करें',
  'Takes 2 minutes · Free · Confidential': '2 मिनट · मुफ़्त · गोपनीय',

  // first page
  'Free project consultation': 'मुफ़्त प्रोजेक्ट सलाह',
  'A smarter way to build your': 'अपना',
  'digital future': 'डिजिटल भविष्य',
  'Answer a few quick questions and our experts will craft a tailored plan and quote for your business.': 'कुछ छोटे सवालों के जवाब दें, हमारे विशेषज्ञ आपके काम के लिए योजना और अनुमानित कीमत तैयार करेंगे।',
  'Get Started': 'शुरू करें',
  'Takes 2 minutes': '2 मिनट लगेंगे',
  '100% confidential': '100% गोपनीय',
  'No obligation': 'कोई बंधन नहीं',

  'Web': 'वेबसाइट',
  'Mobile Apps': 'मोबाइल ऐप',
  'AI Solutions': 'AI समाधान',
  'Watch our story': 'हमारी कहानी देखें',
  'Company video': 'कंपनी का वीडियो',

  // side panel
  "Let's build something": 'आइए मिलकर कुछ',
  'remarkable': 'शानदार',
  'together.': 'बनाएँ।',
  'Free expert consultation': 'विशेषज्ञ से मुफ़्त सलाह',
  'Tailored proposal & quote': 'आपके लिए प्रस्ताव और कीमत',
  'Quick call-back from our team': 'हमारी टीम जल्द कॉल करेगी',

  // buttons
  'Continue': 'आगे बढ़ें',
  'Back': 'पीछे',
  'Send OTP': 'OTP भेजें',
  'Verify': 'जाँचें',
  'Submit': 'जमा करें',

  // service
  "Let's begin ": 'शुरू करें',
  'What are you looking to build?': 'आप क्या बनवाना चाहते हैं?',
  'Pick one, or both if you need a website and an app.': 'एक चुनें, या वेबसाइट और ऐप दोनों चाहिए तो दोनों चुनें।',
  'Website Development': 'वेबसाइट बनवाना',
  'App Development': 'ऐप बनवाना',
  'Business sites, stores, landing pages, web apps': 'बिज़नेस साइट, ऑनलाइन दुकान, लैंडिंग पेज, वेब ऐप',
  'Android, iOS, cross-platform apps and MVPs': 'एंड्रॉयड, आईफ़ोन ऐप और पहला छोटा वर्ज़न',

  // details
  'About you': 'आपके बारे में',
  'Tell us how to reach you': 'बताइए हम आपसे कैसे संपर्क करें',
  "We'll send a one-time code to verify your mobile number.": 'आपका मोबाइल नंबर जाँचने के लिए हम एक कोड भेजेंगे।',
  'Full name': 'पूरा नाम',
  'Mobile number': 'मोबाइल नंबर',
  'Email address': 'ईमेल पता',
  'e.g. Rahul Sharma': 'जैसे: राहुल शर्मा',

  // otp
  'Verify your number': 'नंबर की जाँच',
  'Enter the OTP': 'OTP डालें',
  'We sent a 6-digit code to': 'हमने 6 अंकों का कोड भेजा है',
  'Change': 'बदलें',
  'Resend OTP': 'OTP दोबारा भेजें',

  // type
  'Your project': 'आपका प्रोजेक्ट',
  'You can choose more than one.': 'आप एक से ज़्यादा चुन सकते हैं।',
  'What do you want us to build?': 'आप हमसे क्या बनवाना चाहते हैं?',
  'What type of website are you looking to build?': 'आप किस तरह की वेबसाइट बनवाना चाहते हैं?',
  'What type of app do you want to develop?': 'आप किस तरह का ऐप बनवाना चाहते हैं?',
  'Your website': 'आपकी वेबसाइट',
  'Your app': 'आपका ऐप',
  'Business Website': 'बिज़नेस वेबसाइट',
  'E-commerce Website': 'ऑनलाइन दुकान वाली वेबसाइट',
  'Landing Page': 'एक पेज वाली वेबसाइट',
  'Custom Web Application': 'अपनी ज़रूरत का वेब ऐप',
  'Redesign Existing Website': 'पुरानी वेबसाइट को नया रूप',
  'Android App': 'एंड्रॉयड ऐप',
  'iOS App': 'आईफ़ोन ऐप',
  'Android and iOS App': 'एंड्रॉयड और आईफ़ोन दोनों ऐप',
  'Web App': 'वेब ऐप',
  'MVP / I have an app idea': 'मेरे पास ऐप का आइडिया है',
  'Improve My Existing App': 'मेरे मौजूदा ऐप में सुधार',

  // budget
  'Budget': 'बजट',
  'What is your estimated project budget?': 'आपके प्रोजेक्ट का अनुमानित बजट कितना है?',
  "This helps us suggest the right solution. It's only an estimate.": 'इससे हमें सही सुझाव देने में मदद मिलती है। यह सिर्फ़ अनुमान है।',
  'Starter': 'शुरुआती',
  'Growth': 'बढ़त',
  'Business': 'बिज़नेस',
  'Premium': 'प्रीमियम',
  'to': 'से',
  'and above': 'और उससे ज़्यादा',
  '25 thousand to 50 thousand rupees': 'पच्चीस हज़ार से पचास हज़ार रुपये',
  '50 thousand to 1 lakh rupees': 'पचास हज़ार से एक लाख रुपये',
  '1 lakh to 3 lakh rupees': 'एक लाख से तीन लाख रुपये',
  '3 lakh rupees and above': 'तीन लाख रुपये से ज़्यादा',

  // timeline
  'Timeline': 'समय',
  'When are you planning to start your project?': 'आप काम कब शुरू करना चाहते हैं?',
  'Immediately': 'अभी तुरंत',
  'Within 2–4 weeks': '2 से 4 हफ़्ते में',
  'Within 1–3 months': '1 से 3 महीने में',
  'Just exploring options': 'अभी सिर्फ़ जानकारी ले रहे हैं',

  // existing
  'Current setup': 'अभी की स्थिति',
  'Do you already have a website?': 'क्या आपके पास पहले से वेबसाइट है?',
  'Do you already have an app?': 'क्या आपके पास पहले से ऐप है?',
  'Do you already have a website or an app?': 'क्या आपके पास पहले से वेबसाइट या ऐप है?',
  'Yes, I need improvements': 'हाँ, उसमें सुधार चाहिए',
  'No, I want to build from scratch': 'नहीं, बिल्कुल नया बनवाना है',
  'I have an idea and need guidance': 'आइडिया है, सलाह चाहिए',

  // requirements and voice note
  'Your idea': 'आपका आइडिया',
  'Briefly describe your project requirements': 'अपनी ज़रूरत थोड़े शब्दों में बताइए',
  'Speak or type, whichever is easier for you.': 'बोलें या लिखें, जो आपको आसान लगे।',
  'Tell us about your business, your idea, and the features you need.': 'अपने काम, आइडिया और ज़रूरी सुविधाओं के बारे में लिखें।',
  'Tap to speak': 'बोलने के लिए दबाएँ',
  "Can't type? Record it in any language, up to 2 minutes.": 'लिख नहीं सकते? किसी भी भाषा में 2 मिनट तक बोलें।',
  'Recording…': 'रिकॉर्ड हो रहा है…',
  'Your voice note': 'आपकी आवाज़',
  'Nothing was recorded. Please try again.': 'कुछ रिकॉर्ड नहीं हुआ। फिर से कोशिश करें।',
  'We could not use the microphone. Please allow it, or type your requirement below.': 'माइक चालू नहीं हो पाया। अनुमति दें, या नीचे लिखें।',
  'This recording cannot be played here.': 'यह रिकॉर्डिंग यहाँ नहीं चल सकती।',
  'Voice recording does not work in this browser. Please type your requirement below.': 'इस ब्राउज़र में आवाज़ रिकॉर्ड नहीं होती। कृपया नीचे लिखें।',

  // calendar
  'Last step': 'आख़िरी कदम',
  'Call time': 'कॉल का समय',
  'When should we connect with you?': 'हम आपको कब कॉल करें?',
  'Choose the day and time that suit you, and our team will call you.': 'अपनी सुविधा का दिन और समय चुनें, हमारी टीम कॉल करेगी।',
  'First pick a date': 'पहले तारीख़ चुनें',
  'Best time on': 'सही समय',
  'Morning': 'सुबह',
  'Afternoon': 'दोपहर',
  'Evening': 'शाम',
  'Skip, call me anytime': 'छोड़ें, कभी भी कॉल करें',
  'Pick a date and a time, or choose "Skip, call me anytime".': 'तारीख़ और समय चुनें, या "छोड़ें, कभी भी कॉल करें" दबाएँ।',

  // thank you
  'Thank you,': 'धन्यवाद,',
  "We've received your details. Our team will get back to you shortly with the next steps.": 'आपकी जानकारी हमें मिल गई है। हमारी टीम जल्द ही आपसे संपर्क करेगी।',
  'Send details on WhatsApp': 'WhatsApp पर जानकारी भेजें',
  'WhatsApp will open. Press the send button there.': 'WhatsApp खुलेगा। वहाँ भेजें (Send) बटन दबाएँ।',
  'Our expert reviews your requirements': 'हमारे विशेषज्ञ आपकी ज़रूरत देखेंगे',
  'We call you on': 'हम आपको कॉल करेंगे',
  'You get a tailored plan & quote': 'आपको योजना और कीमत मिलेगी',
  'Your details are saved, but the voice note could not be sent. Our team will ask you about it on the call.': 'आपकी जानकारी सुरक्षित है, पर आवाज़ नहीं जा सकी। हमारी टीम कॉल पर पूछ लेगी।',
  'Visit surfsyncinfotech.in': 'surfsyncinfotech.in देखें',

  // phone picture on the left
  'Book your website right now': 'अपनी वेबसाइट अभी बुक करें',
  'Book your app development with us': 'हमसे अपना ऐप बनवाएँ',
  'How it works': 'यह कैसे होता है',
  'Business website': 'बिज़नेस वेबसाइट',
  'Online store': 'ऑनलाइन दुकान',
  'Landing page': 'एक पेज की साइट',
  'Android app': 'एंड्रॉयड ऐप',
  'iOS app': 'आईफ़ोन ऐप',
  'Your app idea (MVP)': 'आपका ऐप आइडिया',
  'Share your idea': 'आइडिया बताएँ',
  'Pick a call time': 'कॉल का समय चुनें',
  'Get your plan and quote': 'योजना और कीमत पाएँ',

  // read aloud only
  'Tap the Get Started button.': 'शुरू करें बटन दबाएँ।',
  'Type your name, your mobile number and your email. Then tap Send OTP.': 'अपना नाम, मोबाइल नंबर और ईमेल लिखें। फिर OTP भेजें बटन दबाएँ।',
  'We sent a code by SMS to your mobile. Type the six digits here.': 'आपके मोबाइल पर SMS से एक कोड भेजा गया है। वे छह अंक यहाँ लिखें।',
  'After choosing, tap Continue.': 'चुनने के बाद, आगे बढ़ें बटन दबाएँ।',
  'To speak, tap the orange microphone button. Tap again to stop. Then tap Continue.': 'बोलने के लिए नारंगी माइक बटन दबाएँ। रोकने के लिए फिर दबाएँ। फिर आगे बढ़ें दबाएँ।',
  'Tap a date, then choose a time. Then tap Continue.': 'पहले तारीख़ दबाएँ, फिर समय चुनें। उसके बाद आगे बढ़ें दबाएँ।',

  // messages from the server
  'Please enter your full name.': 'कृपया अपना पूरा नाम लिखें।',
  'Please enter your name.': 'कृपया अपना नाम लिखें।',
  'Enter a valid 10-digit Indian mobile number.': '10 अंकों का सही मोबाइल नंबर लिखें।',
  'Please enter a valid 10-digit mobile number.': '10 अंकों का सही मोबाइल नंबर लिखें।',
  'Enter a valid email address.': 'सही ईमेल पता लिखें।',
  'Please enter a valid email.': 'सही ईमेल पता लिखें।',
  'Enter the 6-digit OTP.': '6 अंकों का OTP डालें।',
  'Incorrect OTP. Please try again.': 'OTP ग़लत है। फिर से डालें।',
  'OTP expired. Please request a new one.': 'OTP पुराना हो गया। नया OTP मँगाएँ।',
  'Too many wrong attempts. Request a new OTP.': 'कई बार ग़लत OTP डाला गया। नया OTP मँगाएँ।',
  'Too many OTP requests. Please try again later.': 'बहुत बार OTP माँगा गया। थोड़ी देर बाद कोशिश करें।',
  'Too many requests. Please try again later.': 'थोड़ी देर बाद कोशिश करें।',
  'Session expired. Please verify your number again.': 'समय पूरा हो गया। नंबर दोबारा जाँचें।',
  'Cannot reach the server. Check your connection and try again.': 'सर्वर से संपर्क नहीं हो पाया। इंटरनेट जाँचें।',
  'Something went wrong. Please try again.': 'कुछ गड़बड़ हुई। फिर से कोशिश करें।',
  'Please answer all questions.': 'कृपया सभी सवालों के जवाब दें।',
};

export const Lang = createContext('en');
export const translate = (lang, s) => (lang === 'hi' ? HI[s] ?? s : s);
export function useT() {
  const lang = useContext(Lang);
  return (s) => translate(lang, s);
}
