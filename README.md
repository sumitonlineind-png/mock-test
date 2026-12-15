# Omnicademy Mock Tests: होस्टिंग गाइड

यह पूरा प्रोजेक्ट Firebase पर चलता है (Google साइन-इन, ईमेल साइन-अप, Firestore डेटाबेस, Hosting)।

## फ़ोल्डर में क्या है

| फ़ाइल | काम |
|---|---|
| `public/index.html` | मुख्य पेज और SEO (title, description, Open Graph, schema) |
| `public/app.js` | पूरा ऐप: साइन-इन, टेस्ट, रिज़ल्ट, एडमिन पैनल, Firebase कनेक्शन |
| `public/style.css` | डिज़ाइन |
| `public/robots.txt`, `sitemap.xml` | Google के लिए |
| `public/manifest.webmanifest` + आइकन | फ़ोन पर "Add to Home screen" |
| `public/404.html` | गलत पेज का संदेश |
| `public/.well-known/security.txt` | सुरक्षा की गड़बड़ी बताने का संपर्क |
| `firebase.json` | होस्टिंग सेटिंग और **सुरक्षा हेडर** (CSP, HSTS, X-Frame-Options आदि) |
| `firestore.rules` | **डेटाबेस की सुरक्षा** (सबसे ज़रूरी फ़ाइल) |

## 1. Firebase Console में एक बार का सेटअप

1. **Authentication → Sign-in method** में **Google** और **Email/Password** चालू करें।
2. **Firestore Database → Create database**। Production mode चुनें। लोकेशन `asia-south1 (Mumbai)` रखें।
3. **Authentication → Settings → Authorized domains** में अपना कस्टम डोमेन जोड़ें (`.web.app` वाला पहले से होता है)।
4. **Google Cloud Console → APIs & Services → Credentials** में अपनी Browser API key खोलें। **Website restrictions** में सिर्फ़ अपने डोमेन डालें।
5. **Authentication → Settings → User actions** में *Email enumeration protection* चालू करें।
6. Billing में **Budget alert** लगा दें, ताकि खर्च बढ़ने पर पता चल जाए।

## 2. होस्ट करना (Deploy)

```
npm install -g firebase-tools
firebase login
cd omnicademy-site
firebase deploy
```

यह एक बार में साइट और `firestore.rules` दोनों डाल देता है। बाद में सिर्फ़ रूल्स बदलने हों तो `firebase deploy --only firestore:rules`।

## 3. खुद को एडमिन बनाना (ज़रूरी)

1. लाइव साइट पर Google से एक बार साइन-इन करें।
2. Console → **Authentication → Users** में अपनी **User UID** कॉपी करें।
3. Console → **Firestore → Start collection** → नाम `admins` → Document ID में वही UID चिपकाएँ → एक फ़ील्ड `active` (boolean, true) जोड़ें।
4. साइट रिफ़्रेश करें। अब आपको Admin panel दिखेगा।

एडमिन की सूची ऐप से कोई नहीं बदल सकता, सिर्फ़ Console से बदलती है। इसलिए किसी बच्चे के एडमिन बनने का रास्ता नहीं है।

## 4. कस्टम डोमेन

1. Console → **Hosting → Add custom domain** और बताए गए DNS रिकॉर्ड डालें।
2. इन चार फ़ाइलों में `https://omnicademy-mock-test.web.app` की जगह अपना डोमेन डालें: `index.html`, `sitemap.xml`, `robots.txt`, `.well-known/security.txt`।
   Mac/Linux में: `sed -i 's#omnicademy-mock-test.web.app#आपका-डोमेन.com#g' public/index.html public/sitemap.xml public/robots.txt public/.well-known/security.txt`
3. [Google Search Console](https://search.google.com/search-console) में डोमेन जोड़ें और `sitemap.xml` सबमिट करें।

## 5. सुरक्षा: क्या-क्या लगा है

- **Firestore rules:** कोई भी सिर्फ़ अपना प्रोफ़ाइल पढ़ या बदल सकता है। बच्चा टेस्ट नहीं बना सकता, दूसरों के रिज़ल्ट नहीं देख सकता और खुद को एडमिन नहीं बना सकता। हर लिखा डेटा चेक होता है (फ़ील्ड, लंबाई, टाइप)। रिज़ल्ट में अंक टेस्ट की मार्किंग स्कीम से मिलने ज़रूरी हैं।
- **होम पेज:** साइन-इन से पहले सिर्फ़ टेस्ट का नाम, समय और अंक दिखते हैं, सवाल और जवाब नहीं (`catalog` कलेक्शन)।
- **हेडर (`firebase.json`):** CSP, HSTS, `X-Frame-Options: DENY` (क्लिकजैकिंग से बचाव), `nosniff`, Referrer और Permissions policy।
- **XSS से बचाव:** नाम, शहर और सवाल जैसा हर टेक्स्ट पेज पर डालने से पहले escape होता है।
- **CSV इंजेक्शन से बचाव:** एक्सपोर्ट में `=`, `+`, `-`, `@` से शुरू होने वाले टेक्स्ट को सुरक्षित किया जाता है।
- **पासवर्ड:** कम से कम 8 अक्षर। गलत लॉगिन की सीमा और रीसेट लिंक Firebase खुद संभालता है।

## 6. सीमाएँ (ईमानदारी से)

- **जवाब:** टेस्ट खुलते समय सही जवाब ब्राउज़र तक पहुँचते हैं, क्योंकि स्कोर ब्राउज़र में निकलता है। जो बच्चा Developer Tools जानता है वह उन्हें देख सकता है। प्रैक्टिस टेस्ट के लिए यह ठीक है। अगर असली प्रतियोगिता या लीडरबोर्ड चाहिए तो स्कोर सर्वर पर निकालना होगा (Cloud Functions, Blaze प्लान)। यह बाद में जोड़ा जा सकता है।
- **नकली स्कोर:** रूल्स जाँचते हैं कि स्कोर का गणित सही है, पर यह नहीं कि जवाब सही थे। इसलिए रिज़ल्ट को "आधिकारिक" न मानें।
- **`unsafe-inline`:** CSP में यह इसलिए है क्योंकि ऐप में `onclick` जैसे इनलाइन हैंडलर हैं। इसे हटाने के लिए उन्हें event listeners में बदलना होगा (आगे का सुधार)।
- **App Check:** बॉट रोकने के लिए Firebase **App Check** (reCAPTCHA) चालू करने की सलाह है। इसके लिए आपकी site key चाहिए, इसलिए मैंने कोड में नहीं डाला।
- **Firebase API key:** यह छिपाने वाली चीज़ नहीं है। असली सुरक्षा Firestore rules और ऊपर की key restriction से होती है।
- **एडमिन व्यू:** एडमिन पैनल अभी सबसे नए 500 रिज़ल्ट लोड करता है। बहुत बच्चे होने पर पेज-दर-पेज लोड जोड़ना होगा।
