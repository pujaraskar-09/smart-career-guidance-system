// Global i18n translation system for Smart Career Guidance System
import { useState, useEffect } from "react";

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", nativeName: "English (US)", flag: "🇺🇸" },
  { code: "hi", label: "Hindi", nativeName: "हिन्दी (Hindi)", flag: "🇮🇳" },
  { code: "mr", label: "Marathi", nativeName: "मराठी (Marathi)", flag: "🇮🇳" },
  { code: "es", label: "Spanish", nativeName: "Español (Spanish)", flag: "🇪🇸" },
];

export const TRANSLATIONS = {
  en: {
    // Topbar & System
    brandName: "CareerGuide",
    brandSubtitle: "Smart Career Guidance",
    systemSubtitle: "Smart Career Guidance System",
    menu: "MENU",

    // Navigation
    dashboard: "Dashboard",
    myProfile: "My Profile",
    assessment: "Career Assessment",
    careers: "Explore Careers",
    recommendations: "Recommendations",
    skillGap: "Skill Gap Analysis",
    resources: "Learning Resources",
    roadmap: "Career Roadmap",
    readiness: "Interview Hub",
    progress: "My Progress",
    resumeAnalyzer: "Resume Analyzer",
    settings: "Settings",
    logout: "Logout",

    // Header Icons
    notifications: "Notifications",
    settingsIcon: "Settings",
    profileIcon: "My Profile",

    // Settings Page Banner
    settingsTitle: "Settings",
    settingsDescription: "Manage your registered student information, contact details, and account preferences",

    // Vertical Tabs
    tabAccount: "Account Settings",
    tabAccountDesc: "Manage student identity summary, contact information, and career preferences",
    tabSecurity: "Security & Privacy",
    tabSecurityDesc: "Login credentials, email/phone verification, password management, privacy, and data export",
    tabNotifications: "Notifications",
    tabNotificationsDesc: "Control how you receive notifications.",
    tabLanguage: "Language",
    tabLanguageDesc: "Set application display language across the entire platform",
    tabAppearance: "Appearance",
    tabAppearanceDesc: "Customize theme mode (Light, Dark, System Default)",
    tabAbout: "About Career Guide",
    tabAboutDesc: "Platform overview, software version, privacy commitment, and support",

    // Account Settings Content
    studentProfileSummary: "Student Profile Summary",
    fullName: "Full Name",
    studentId: "Student ID",
    registeredEmail: "Registered Email",
    phoneNumber: "Phone Number",
    academicProgram: "Academic Program",
    targetRole: "Target Role",
    editInProfile: "Edit in My Profile →",
    manageSecurity: "Manage Security →",
    notConfigured: "Not configured",
    careerPreferences: "Career Preferences",
    careerPrefsDesc: "Configure your target roles, preferred industries, and work arrangement preferences",
    preferredWorkMode: "Preferred Work Arrangement",
    employmentType: "Employment Type",
    willingToRelocate: "Willing to Relocate",
    targetIndustry: "Preferred Industry",
    expectedSalary: "Expected Experience / Salary Range",
    savePreferences: "Save Preferences",

    // Security & Privacy Content
    accountCredentials: "Account Credentials",
    verifiedBadge: "✓ Verified",
    manageEmail: "Manage Email",
    addEmail: "Add Email",
    managePhone: "Manage Phone",
    addPhone: "Add Phone",
    changePhoneNumber: "Change Phone Number",
    addPhoneNumber: "Add Phone Number",
    noPhoneAdded: "No phone number added",
    savePhoneNumber: "Save Phone Number",
    saveChanges: "Save Changes",
    currentNumber: "Current Number",
    newPhoneNumber: "New Phone Number",
    mobileNumber: "Mobile Number",
    countryCode: "Country Code",
    phoneAddedSuccess: "Phone number added successfully",
    phoneUpdatedSuccess: "Phone number updated successfully",
    passwordAndAuth: "Password & Authentication",
    password: "Password",
    passwordSub: "Protected with BCrypt hash encryption & single-use verification links",
    changePassword: "Change Password",
    twoFactorAuth: "Two-Factor Authentication (2FA)",
    twoFactorSub: "Require an email OTP whenever logging in from an unfamiliar device",
    activeSessions: "Active Devices & Sessions",
    terminateSessions: "Terminate Other Sessions",
    thisDevice: "This Device",
    privacyGovernance: "Privacy & Data Governance",
    recruiterVisibility: "Recruiter Search Visibility",
    recruiterVisibilitySub: "Allow verified hiring partners to view your verified skill badges and portfolio",
    aiDataSharing: "AI Recommendation Optimization",
    aiDataSharingSub: "Allow our AI guidance engine to use anonymized profile data to refine career roadmaps",
    activityTracking: "Activity & Search Tracking",
    activityTrackingSub: "Record career searches and viewed resources to personalize recommendations",
    personalDataExport: "Personal Data Export",
    downloadPdfBtn: "Download My Data (PDF)",
    downloadPdfDesc: "Generate a formatted, printable PDF report containing your full academic profile, career preferences, skills, and progress",
    accountDeletion: "Account Deletion",
    deleteAccountBtn: "Delete Account",
    deleteAccountDesc: "Permanently delete your profile, assessments, and learning progress. This action is irreversible.",

    // Notifications Content
    unread: "unread",
    showingNotifications: "Showing {count} notifications ({unread} unread)",
    markAllRead: "✓ Mark all as read",
    clearAll: "🗑️ Clear all",
    noNotifications: "No notifications right now",
    noNotificationsDesc: "You are all caught up! New career recommendations and alerts will appear here.",
    channelPreferences: "Notification Channels",
    inAppChannel: "In-App Notification Feed",
    inAppChannelSub: "Instant alerts within the dashboard for milestones and recommendations",
    emailChannel: "Email Notifications",
    emailChannelSub: "Receive critical career match updates and assessment results via email",
    weeklyDigest: "Weekly Career Summary Digest",
    weeklyDigestSub: "A weekly recap of recommended internships, resources, and roadmap milestones",
    jobAlerts: "Job & Internship Match Alerts",
    jobAlertsSub: "Real-time alerts when new roles matching your target profile are posted",

    // Language Content
    appLanguageTitle: "Application Language",
    appLanguageDesc: "Choose your preferred language for the interface, menus, and career guidance.",

    // Appearance Content
    themeMode: "Theme Mode",
    lightMode: "Light Mode",
    lightModeDesc: "Clean, high-contrast daylight theme",
    darkMode: "Dark Mode",
    darkModeDesc: "Modern dark slate interface, easy on the eyes",
    systemMode: "System Default",
    systemModeDesc: "Automatically syncs with your device's operating system mode",

    // About Content
    aboutHeader: "Smart Career Guidance Platform",
    aboutTagline: "Empowering students with AI-guided career discovery, skill gap analysis, and tailored learning paths.",
    aboutVersion: "Version 2.4.0 • Production Release",
    coreCapabilities: "Core Capabilities",
    cap1Title: "Personalized Career Matching",
    cap1Desc: "Matches student interests, academic background, and competencies with top industry career tracks.",
    cap2Title: "7-Phase Structured Roadmap",
    cap2Desc: "Step-by-step milestone guidance from foundational concepts to interview readiness and placement.",
    cap3Title: "Skill Gap & Resource Hub",
    cap3Desc: "Pinpoints exactly what technical skills you are missing and recommends curated free learning materials.",
    cap4Title: "Verified Career Readiness",
    cap4Desc: "Evaluates resume completeness, project portfolio, and technical aptitude to measure placement readiness.",
    privacyTrust: "Privacy, Trust & Security",
    privacyTrustDesc: "CareerGuide is committed to safeguarding student data. We adhere to industry-standard data encryption, zero advertising, and strict role-based access controls.",
    helpSupport: "Help & Support",
    supportEmail: "support@careerguide.org",
    docsUrl: "docs.careerguide.org",
    allRightsReserved: "© 2026 CareerGuide • All rights reserved.",

    // Admin Portal Translations
    adminPortalTitle: "CareerGuide Admin",
    adminPortalSub: "Administrative Portal",
    adminWelcomeBack: "Welcome back",
    adminToday: "Today",
    adminSearchPlaceholder: "Search students, programs, target roles...",
    adminQuickActions: "Quick Actions",
    adminSignOut: "Sign Out",
    adminViewProfile: "Admin Profile",

    // Admin Navigation
    adminNavDashboard: "Dashboard",
    adminNavStudents: "Students",
    adminNavAssessments: "Assessments",
    adminNavCareers: "Careers",
    adminNavSkills: "Skills",
    adminNavReports: "Reports",
    adminNavSendAnnouncement: "Send Announcement",
    adminNavSettings: "Settings",
    adminNavLogout: "Logout",

    // Admin Subtitles
    adminSubDashboard: "Here is what is happening across your student guidance system today.",
    adminSubStudents: "Manage, search, and monitor student academic progression",
    adminSubAssessments: "Review assessment results, scores, and evaluation analytics",
    adminSubCareers: "Explore all industry sectors, salary metrics, and skill requirements",
    adminSubSkills: "Review technical competencies, skill gap benchmarks, and curriculum mapping",
    adminSubReports: "Institutional metrics, placement trends, and academic performance analytics",
    adminSubSend: "Share important career-related updates with students.",
    adminSubSettings: "Configure administrative credentials, security rules, display language, and appearance",

    // Send Announcement
    sendAnnouncementTitle: "Send Announcement",
    sendAnnouncementSub: "Share important career-related updates with students.",
    announcementTitleLabel: "Announcement Title",
    announcementTitlePlaceholder: "e.g. Upcoming Campus Placement Drive",
    announcementMessageLabel: "Message",
    announcementMessagePlaceholder: "Enter announcement details, instructions, or deadlines...",
    announcementTypeLabel: "Announcement Type",
    sendToLabel: "Send To",
    allStudentsOption: "All Students",
    selectedStudentsOption: "Selected Students",
    typeCareerGuidance: "Career Guidance",
    typeAssessment: "Assessment",
    typeLearningResources: "Learning Resources",
    typePlacement: "Placement",
    typeGeneral: "General",
    btnSendAnnouncement: "Send Announcement",
    btnSending: "Sending...",
    btnClearDraft: "Clear Draft",
    announcementSentSuccess: "Announcement posted and delivered to students successfully!",
    announcementTitleReq: "Please enter announcement title.",
    announcementMsgReq: "Please enter announcement message.",
    recentAnnouncementsTitle: "Recent Announcements",
    noRecentAnnouncements: "No announcements posted yet. Use the form above to post an announcement.",
    colTitle: "Title",
    colType: "Type",
    colDate: "Date",
    colRecipients: "Recipients",

    // Admin Settings Tabs
    adminTabAccount: "Account",
    adminTabSecurity: "Security & Privacy",
    adminTabLanguage: "Language",
    adminTabAppearance: "Appearance",
    adminTabAbout: "About",

    // Admin Language Tab
    adminLangHeader: "Display Language",
    adminLangSub: "Choose the language to use across the administration portal. The interface updates instantly.",
  },

  hi: {
    brandName: "करियरगाइड",
    brandSubtitle: "स्मार्ट करियर मार्गदर्शन",
    systemSubtitle: "स्मार्ट करियर मार्गदर्शन प्रणाली",
    menu: "मेनू",

    dashboard: "डैशबोर्ड",
    myProfile: "मेरी प्रोफ़ाइल",
    assessment: "करियर मूल्यांकन",
    careers: "करियर विकल्प",
    recommendations: "अनुशंसाएं",
    skillGap: "कौशल अंतर विश्लेषण",
    resources: "शिक्षण संसाधन",
    roadmap: "करियर रोडमैप",
    readiness: "करियर तत्परता",
    progress: "मेरी प्रगति",
    resumeAnalyzer: "बायोडाटा विश्लेषक",
    settings: "सेटिंग्स",
    logout: "लॉगआउट",

    notifications: "सूचनाएं",
    settingsIcon: "सेटिंग्स",
    profileIcon: "मेरी प्रोफ़ाइल",

    settingsTitle: "सेटिंग्स",
    settingsDescription: "अपनी पंजीकृत छात्र जानकारी, संपर्क विवरण और खाता प्राथमिकताओं का प्रबंधन करें",

    tabAccount: "खाता सेटिंग्स",
    tabAccountDesc: "छात्र पहचान सारांश, संपर्क जानकारी और करियर प्राथमिकताओं का प्रबंधन करें",
    tabSecurity: "सुरक्षा और गोपनीयता",
    tabSecurityDesc: "लॉगिन क्रेडेंशियल, ईमेल/फ़ोन सत्यापन, पासवर्ड प्रबंधन और डेटा निर्यात",
    tabNotifications: "Notifications",
    tabNotificationsDesc: "अपनी अधिसूचना प्राथमिकताएं नियंत्रित करें",
    tabLanguage: "भाषा चयन",
    tabLanguageDesc: "संपूर्ण प्लेटफॉर्म के लिए अपनी पसंदीदा भाषा चुनें",
    tabAppearance: "रूप-रंग और थीम",
    tabAppearanceDesc: "थीम मोड अनुकूलित करें (लाइट, डार्क, सिस्टम डिफ़ॉल्ट)",
    tabAbout: "करियर गाइड के बारे में",
    tabAboutDesc: "प्लेटफ़ॉर्म अवलोकन, संस्करण, गोपनीयता प्रतिबद्धता और सहायता",

    studentProfileSummary: "छात्र प्रोफ़ाइल सारांश",
    fullName: "पूरा नाम",
    studentId: "छात्र आईडी",
    registeredEmail: "पंजीकृत ईमेल",
    phoneNumber: "फ़ोन नंबर",
    academicProgram: "शैक्षणिक कार्यक्रम",
    targetRole: "लक्ष्य पद / रोल",
    editInProfile: "प्रोफ़ाइल में संपादित करें →",
    manageSecurity: "सुरक्षा प्रबंधित करें →",
    notConfigured: "कॉन्फ़िगर नहीं किया गया",
    careerPreferences: "करियर प्राथमिकताएं",
    careerPrefsDesc: "अपनी लक्षित भूमिकाएं, पसंदीदा उद्योग और कार्य व्यवस्था कॉन्फ़िगर करें",
    preferredWorkMode: "पसंदीदा कार्य व्यवस्था",
    employmentType: "रोज़गार प्रकार",
    willingToRelocate: "स्थानांतरण के लिए तैयार",
    targetIndustry: "पसंदीदा उद्योग",
    expectedSalary: "अपेक्षित अनुभव / वेतन सीमा",
    savePreferences: "प्राथमिकताएं सहेजें",

    accountCredentials: "खाता क्रेडेंशियल",
    verifiedBadge: "✓ सत्यापित",
    manageEmail: "ईमेल प्रबंधित करें",
    addEmail: "ईमेल जोड़ें",
    managePhone: "फ़ोन प्रबंधित करें",
    addPhone: "फ़ोन जोड़ें",
    changePhoneNumber: "फ़ोन नंबर बदलें",
    addPhoneNumber: "फ़ोन नंबर जोड़ें",
    noPhoneAdded: "कोई फ़ोन नंबर नहीं जोड़ा गया",
    savePhoneNumber: "फ़ोन नंबर सहेजें",
    saveChanges: "परिवर्तन सहेजें",
    currentNumber: "वर्तमान नंबर",
    newPhoneNumber: "नया फ़ोन नंबर",
    mobileNumber: "मोबाइल नंबर",
    countryCode: "देश कोड",
    phoneAddedSuccess: "फ़ोन नंबर सफलतापूर्वक जोड़ा गया",
    phoneUpdatedSuccess: "फ़ोन नंबर सफलतापूर्वक अपडेट किया गया",
    passwordAndAuth: "पासवर्ड और प्रमाणीकरण",
    password: "पासवर्ड",
    passwordSub: "BCrypt हैश एन्क्रिप्शन और एकल-उपयोग सत्यापन लिंक द्वारा सुरक्षित",
    changePassword: "पासवर्ड बदलें",
    twoFactorAuth: "दो-चरणीय प्रमाणीकरण (2FA)",
    twoFactorSub: "नए डिवाइस से लॉगिन करने पर ईमेल ओटीपी आवश्यक करें",
    activeSessions: "सक्रिय डिवाइस और सत्र",
    terminateSessions: "अन्य सत्र समाप्त करें",
    thisDevice: "यह डिवाइस",
    privacyGovernance: "गोपनीयता और डेटा शासन",
    recruiterVisibility: "रिक्रूटर सर्च दृश्यता",
    recruiterVisibilitySub: "सत्यापित भर्ती भागीदारों को अपनी प्रोफ़ाइल देखने की अनुमति दें",
    aiDataSharing: "एआई अनुशंसा अनुकूलन",
    aiDataSharingSub: "रोडमैप को बेहतर बनाने के लिए अनाम डेटा साझा करने की अनुमति दें",
    activityTracking: "गतिविधि ट्रैकिंग",
    activityTrackingSub: "अनुशंसाओं को व्यक्तिगत बनाने के लिए खोज इतिहास रिकॉर्ड करें",
    personalDataExport: "व्यक्तिगत डेटा निर्यात",
    downloadPdfBtn: "मेरा डेटा डाउनलोड करें (PDF)",
    downloadPdfDesc: "अपनी पूरी शैक्षणिक प्रोफ़ाइल, कौशल और प्रगति की एक संरचित PDF रिपोर्ट तैयार करें",
    accountDeletion: "खाता हटाना",
    deleteAccountBtn: "खाता हटाएं",
    deleteAccountDesc: "अपनी प्रोफ़ाइल और प्रगति स्थायी रूप से हटाएं। यह क्रिया अपरिवर्तनीय है।",

    unread: "अपठित",
    showingNotifications: "{count} सूचनाएं दिखाई जा रही हैं ({unread} अपठित)",
    markAllRead: "✓ सभी को पढ़ा हुआ चिह्नित करें",
    clearAll: "🗑️ सब साफ करें",
    noNotifications: "फ़िलहाल कोई सूचना नहीं है",
    noNotificationsDesc: "सब कुछ अद्यतित है! नई करियर अनुशंसाएं यहां दिखाई देंगी।",
    channelPreferences: "अधिसूचना चैनल",
    inAppChannel: "ऐप सूचनाएं",
    inAppChannelSub: "डैशबोर्ड में तुरंत अलर्ट",
    emailChannel: "ईमेल सूचनाएं",
    emailChannelSub: "करियर मैच और परिणाम ईमेल पर प्राप्त करें",
    weeklyDigest: "साप्ताहिक करियर सारांश",
    weeklyDigestSub: "साप्ताहिक महत्वपूर्ण अपडेट और मील के पत्थर",
    jobAlerts: "नौकरी और इंटर्नशिप अलर्ट",
    jobAlertsSub: "नई नौकरियों के लिए तत्काल अलर्ट",

    appLanguageTitle: "एप्लिकेशन भाषा",
    appLanguageDesc: "इंटरफ़ेस और मार्गदर्शन के लिए अपनी पसंदीदा भाषा चुनें।",

    themeMode: "थीम मोड",
    lightMode: "लाइट मोड",
    lightModeDesc: "साफ और स्पष्ट दिन का थीम",
    darkMode: "डार्क मोड",
    darkModeDesc: "आंखों के लिए आरामदायक आधुनिक डार्क थीम",
    systemMode: "सिस्टम डिफ़ॉल्ट",
    systemModeDesc: "स्वचालित रूप से आपके डिवाइस के अनुसार समायोजित होता है",

    aboutHeader: "स्मार्ट करियर मार्गदर्शन प्रणाली",
    aboutTagline: "छात्रों को एआई-मार्गदर्शित करियर खोज, कौशल अंतर और रोडमैप के साथ सशक्त बनाना।",
    aboutVersion: "संस्करण 2.4.0 • प्रोडक्शन रिलीज",
    coreCapabilities: "मुख्य क्षमताएं",
    cap1Title: "व्यक्तिगत करियर मैचिंग",
    cap1Desc: "छात्रों की रुचि और योग्यता को शीर्ष करियर विकल्पों से जोड़ता है।",
    cap2Title: "7-चरणीय संरचित रोडमैप",
    cap2Desc: "कौशल सीखने से लेकर साक्षात्कार तक चरण-दर-चरण मार्गदर्शन।",
    cap3Title: "कौशल अंतर और संसाधन हब",
    cap3Desc: "पहचानें कि क्या कमी है और निःशुल्क शिक्षण सामग्री प्राप्त करें।",
    cap4Title: "करियर तत्परता मूल्यांकन",
    cap4Desc: "प्लेसमेंट की तैयारी को मापने के लिए पूर्ण विश्लेषण।",
    privacyTrust: "गोपनीयता, विश्वास और सुरक्षा",
    privacyTrustDesc: "करियरगाइड छात्र डेटा की सुरक्षा के लिए प्रतिबद्ध है।",
    helpSupport: "सहायता और समर्थन",
    supportEmail: "support@careerguide.org",
    docsUrl: "docs.careerguide.org",
    allRightsReserved: "© 2026 करियरगाइड • सर्वाधिकार सुरक्षित।",

    // Admin Portal Translations
    adminPortalTitle: "करियरगाइड व्यवस्थापक",
    adminPortalSub: "प्रशासनिक पोर्टल",
    adminWelcomeBack: "वापसी पर स्वागत है",
    adminToday: "आज",
    adminSearchPlaceholder: "छात्र, कार्यक्रम, लक्ष्य भूमिकाएं खोजें...",
    adminQuickActions: "त्वरित कार्रवाई",
    adminSignOut: "साइन आउट",
    adminViewProfile: "व्यवस्थापक प्रोफ़ाइल",

    // Admin Navigation
    adminNavDashboard: "डैशबोर्ड",
    adminNavStudents: "विद्यार्थी",
    adminNavAssessments: "मूल्यांकन",
    adminNavCareers: "करियर",
    adminNavSkills: "कौशल",
    adminNavReports: "रिपोर्ट्स",
    adminNavSendAnnouncement: "सूचना पाठवा (घोषणा)",
    adminNavSettings: "सेटिंग्स",
    adminNavLogout: "लॉगआउट",

    // Admin Subtitles
    adminSubDashboard: "यहाँ आज आपके विद्यार्थी मार्गदर्शन प्रणाली का अवलोकन है।",
    adminSubStudents: "विद्यार्थी शैक्षणिक प्रगति का प्रबंधन, खोज और निगरानी करें",
    adminSubAssessments: "मूल्यांकन परिणाम, स्कोर और विश्लेषण की समीक्षा करें",
    adminSubCareers: "सभी उद्योग क्षेत्रों, वेतन मेट्रिक्स और कौशल आवश्यकताओं का अन्वेषण करें",
    adminSubSkills: "तकनीकी दक्षताओं, कौशल अंतर बेंचमार्क और पाठ्यक्रम मानचित्रण की समीक्षा करें",
    adminSubReports: "संस्थागत मेट्रिक्स, प्लेसमेंट रुझान और शैक्षणिक प्रदर्शन एनालिटिक्स",
    adminSubSend: "विद्यार्थियों के साथ करियर से संबंधित महत्वपूर्ण अपडेट साझा करें।",
    adminSubSettings: "व्यवस्थापक क्रेडेंशियल, सुरक्षा नियम, भाषा और दिखावट कॉन्फ़िगर करें",

    // Send Announcement
    sendAnnouncementTitle: "सूचना भेजें",
    sendAnnouncementSub: "विद्यार्थियों के साथ करियर से संबंधित महत्वपूर्ण अपडेट साझा करें।",
    announcementTitleLabel: "सूचना शीर्षक",
    announcementTitlePlaceholder: "उदा. आगामी कैंपस प्लेसमेंट ड्राइव",
    announcementMessageLabel: "संदेश",
    announcementMessagePlaceholder: "सूचना विवरण, निर्देश या समय सीमा दर्ज करें...",
    announcementTypeLabel: "सूचना प्रकार",
    sendToLabel: "किसे भेजें",
    allStudentsOption: "सभी विद्यार्थी",
    selectedStudentsOption: "चयनित विद्यार्थी",
    typeCareerGuidance: "करियर मार्गदर्शन",
    typeAssessment: "मूल्यांकन",
    typeLearningResources: "शिक्षण संसाधन",
    typePlacement: "प्लेसमेंट",
    typeGeneral: "सामान्य",
    btnSendAnnouncement: "सूचना भेजें",
    btnSending: "भेजा जा रहा है...",
    btnClearDraft: "ड्राफ्ट साफ़ करें",
    announcementSentSuccess: "सूचना सफलतापूर्वक प्रकाशित और छात्रों तक पहुंचाई गई!",
    announcementTitleReq: "कृपया सूचना शीर्षक दर्ज करें।",
    announcementMsgReq: "कृपया सूचना संदेश दर्ज करें।",
    recentAnnouncementsTitle: "हाल की सूचनाएं",
    noRecentAnnouncements: "अभी तक कोई सूचना पोस्ट नहीं की गई है। सूचना पोस्ट करने के लिए ऊपर दिए गए फॉर्म का उपयोग करें।",
    colTitle: "शीर्षक",
    colType: "प्रकार",
    colDate: "दिनांक",
    colRecipients: "प्राप्तकर्ता",

    // Admin Settings Tabs
    adminTabAccount: "खाता",
    adminTabSecurity: "सुरक्षा एवं गोपनीयता",
    adminTabLanguage: "भाषा",
    adminTabAppearance: "दिखावट",
    adminTabAbout: "के बारे में",

    // Admin Language Tab
    adminLangHeader: "प्रदर्शन भाषा",
    adminLangSub: "प्रशासन पोर्टल में उपयोग करने के लिए भाषा चुनें। इंटरफ़ेस तुरंत अपडेट होता है।",
  },

  mr: {
    brandName: "करिअरगाईड",
    brandSubtitle: "स्मार्ट करिअर मार्गदर्शन",
    systemSubtitle: "स्मार्ट करिअर मार्गदर्शन प्रणाली",
    menu: "मेनू",

    dashboard: "डॅशबोर्ड",
    myProfile: "माझी प्रोफाईल",
    assessment: "करिअर मूल्यमापन",
    careers: "करिअर पर्याय",
    recommendations: "शिफारसी",
    skillGap: "कौशल्य अंतर विश्लेषण",
    resources: "अभ्यास साहित्य",
    roadmap: "करिअर रोडमॅप",
    readiness: "करिअर सज्जता",
    progress: "माझी प्रगती",
    resumeAnalyzer: "रेझ्युमे विश्लेषक",
    settings: "सेटिंग्ज",
    logout: "लॉगआउट",

    notifications: "सूचना",
    settingsIcon: "सेटिंग्ज",
    profileIcon: "माझी प्रोफाईल",

    settingsTitle: "सेटिंग्ज",
    settingsDescription: "तुमची नोंदणीकृत विद्यार्थी माहिती, संपर्क तपशील आणि खाते प्राधान्ये व्यवस्थापित करा",

    tabAccount: "खाते सेटिंग्ज",
    tabAccountDesc: "विद्यार्थी ओळख सारांश, संपर्क माहिती आणि करिअर प्राधान्ये व्यवस्थापित करा",
    tabSecurity: "सुरक्षा आणि गोपनीयता",
    tabSecurityDesc: "लॉगिन क्रेडेन्शियल, ईमेल/फोन पडताळणी, पासवर्ड व्यवस्थापन आणि डेटा निर्यात",
    tabNotifications: "Notifications",
    tabNotificationsDesc: "तुमच्या सूचना प्राधान्ये नियंत्रित करा",
    tabLanguage: "भाषा निवड",
    tabLanguageDesc: "संपूर्ण प्लॅटफॉर्मवर ॲप्लिकेशन डिस्प्ले भाषा निवडा",
    tabAppearance: "रूप आणि थीम",
    tabAppearanceDesc: "थीम मोड सानुकूलित करा (लाइट, डार्क, सिस्टम डीफॉल्ट)",
    tabAbout: "करिअर गाईड बद्दल",
    tabAboutDesc: "प्लॅटफॉर्म विहंगावलोकन, आवृत्ती, गोपनीयता वचनबद्धता आणि मदत",

    studentProfileSummary: "विद्यार्थी प्रोफाईल सारांश",
    fullName: "पूर्ण नाव",
    studentId: "विद्यार्थी आयडी",
    registeredEmail: "नोंदणीकृत ईमेल",
    phoneNumber: "फोन नंबर",
    academicProgram: "शैक्षणिक कार्यक्रम",
    targetRole: "लक्ष्य पद / भूमिका",
    editInProfile: "माझ्या प्रोफाईलमध्ये संपादित करा →",
    manageSecurity: "सुरक्षा व्यवस्थापित करा →",
    notConfigured: "कॉन्फिगर केलेले नाही",
    careerPreferences: "करिअर प्राधान्ये",
    careerPrefsDesc: "तुमची लक्ष्यित पदे, पसंतीचे उद्योग आणि कार्य व्यवस्था कॉन्फिगर करा",
    preferredWorkMode: "पसंतीची कार्य व्यवस्था",
    employmentType: "रोजगार प्रकार",
    willingToRelocate: "स्थलांतरासाठी तयार आहात",
    targetIndustry: "पसंतीचा उद्योग",
    expectedSalary: "अपेक्षित अनुभव / वेतन श्रेणी",
    savePreferences: "प्राधान्ये जतन करा",

    accountCredentials: "खाते क्रेडेन्शियल",
    verifiedBadge: "✓ पडताळणी पूर्ण",
    manageEmail: "ईमेल व्यवस्थापित करा",
    addEmail: "ईमेल जोडा",
    managePhone: "फोन व्यवस्थापित करा",
    addPhone: "फोन जोडा",
    changePhoneNumber: "फोन नंबर बदला",
    addPhoneNumber: "फोन नंबर जोडा",
    noPhoneAdded: "कोणताही फोन नंबर जोडलेला नाही",
    savePhoneNumber: "फोन नंबर जतन करा",
    saveChanges: "बदल जतन करा",
    currentNumber: "सध्याचा नंबर",
    newPhoneNumber: "नवीन फोन नंबर",
    mobileNumber: "मोबाईल नंबर",
    countryCode: "देश कोड",
    phoneAddedSuccess: "फोन नंबर यशस्वीरित्या जोडला गेला",
    phoneUpdatedSuccess: "फोन नंबर यशस्वीरित्या अपडेट केला गेला",
    passwordAndAuth: "पासवर्ड आणि प्रमाणीकरण",
    password: "पासवर्ड",
    passwordSub: "BCrypt हॅश एन्क्रिप्शन आणि सुरक्षित पडताळणी लिंकद्वारे संरक्षित",
    changePassword: "पासवर्ड बदला",
    twoFactorAuth: "दुहेरी प्रमाणीकरण (2FA)",
    twoFactorSub: "नवीन डिव्हाइसवरून लॉगिन करताना ईमेल ओटीपी आवश्यक करा",
    activeSessions: "सक्रिय डिव्हाइसेस आणि सत्रे",
    terminateSessions: "इतर सत्रे समाप्त करा",
    thisDevice: "हे डिव्हाइस",
    privacyGovernance: "गोपनीयता आणि डेटा व्यवस्थापन",
    recruiterVisibility: "रिक्रूटर शोध दृश्यमानता",
    recruiterVisibilitySub: "प्रमाणित भरती भागीदारांना तुमची प्रोफाईल पाहण्याची परवानगी द्या",
    aiDataSharing: "एआय शिफारस ऑप्टिमायझेशन",
    aiDataSharingSub: "रोडमॅप अधिक अचूक करण्यासाठी डेटा सामायिक करण्यास अनुमती द्या",
    activityTracking: "क्रियाकलाप ट्रॅकिंग",
    activityTrackingSub: "शिफारसी वैयक्तिकृत करण्यासाठी शोध इतिहास नोंदवा",
    personalDataExport: "वैयक्तिक डेटा निर्यात",
    downloadPdfBtn: "माझा डेटा डाउनलोड करा (PDF)",
    downloadPdfDesc: "तुमच्या शैक्षणिक तपशील, कौशल्ये आणि प्रगतीचा अधिकृत PDF अहवाल मिळवा",
    accountDeletion: "खाते हटवणे",
    deleteAccountBtn: "खाते हटवा",
    deleteAccountDesc: "तुमची प्रोफाईल आणि प्रगती कायमस्वरूपी हटवा. ही क्रिया पूर्ववत करता येत नाही.",

    unread: "न वाचलेले",
    showingNotifications: "{count} सूचना दाखवत आहे ({unread} न वाचलेले)",
    markAllRead: "✓ सर्व वाचलेले म्हणून चिन्हांकित करा",
    clearAll: "🗑️ सर्व साफ करा",
    noNotifications: "सध्या कोणतीही सूचना नाही",
    noNotificationsDesc: "सर्व काही अद्ययावत आहे! नवीन करिअर शिफारसी येथे दिसतील.",
    channelPreferences: "सूचना चॅनेल्स",
    inAppChannel: "ॲप सूचना",
    inAppChannelSub: "डॅशबोर्डवर तात्काळ सूचना",
    emailChannel: "ईमेल सूचना",
    emailChannelSub: "करिअर शिफारसी ईमेलवर मिळवा",
    weeklyDigest: "साप्ताहिक करिअर सारांश",
    weeklyDigestSub: "साप्ताहिक महत्वाचे अपडेट्स",
    jobAlerts: "नोकरी आणि इंटर्नशिप अलर्ट",
    jobAlertsSub: "नवीन पदांसाठी तत्काळ सूचना",

    appLanguageTitle: "ॲप्लिकेशन भाषा",
    appLanguageDesc: "इंटरफेस आणि मार्गदर्शनासाठी तुमची पसंतीची भाषा निवडा.",

    themeMode: "थीम मोड",
    lightMode: "लाइट मोड",
    lightModeDesc: "दिवसाच्या अभ्यासासाठी स्वच्छ आणि स्पष्ट थीम",
    darkMode: "डार्क मोड",
    darkModeDesc: "डोळ्यांसाठी आरामदायी आधुनिक डार्क थीम",
    systemMode: "सिस्टम डीफॉल्ट",
    systemModeDesc: "तुमच्या डिव्हाइसच्या थीमशी आपोआप सिंक होते",

    aboutHeader: "स्मार्ट करिअर मार्गदर्शन प्रणाली",
    aboutTagline: "विद्यार्थ्यांना एआय-आधारित करिअर शोध, कौशल्य अंतर आणि रोडमॅपसह सक्षम करणे.",
    aboutVersion: "आवृत्ती 2.4.0 • प्रोडक्शन रिलीज",
    coreCapabilities: "मुख्य क्षमता",
    cap1Title: "वैयक्तिकृत करिअर मॅचिंग",
    cap1Desc: "विद्यार्थ्यांची आवड आणि कौशल्ये योग्य करिअर पर्यायांशी जोडते.",
    cap2Title: "7-टप्प्यांचा संरचित रोडमॅप",
    cap2Desc: "कौशल्य शिक्षणापासून मुलाखत तयारीपर्यंत पायरी-दर-पायरी मार्गदर्शन.",
    cap3Title: "कौशल्य अंतर आणि संसाधने",
    cap3Desc: "कोणती कौशल्ये आवश्यक आहेत ते ओळखून मोफत अभ्यास साहित्य पुरवते.",
    cap4Title: "करिअर सज्जता पडताळणी",
    cap4Desc: "नोकरीच्या तयारीचे सर्वसमावेशक मूल्यमापन.",
    privacyTrust: "गोपनीयता, विश्वास आणि सुरक्षा",
    privacyTrustDesc: "करिअरगाईड विद्यार्थी डेटा सुरक्षित ठेवण्यासाठी कटिबद्ध आहे.",
    helpSupport: "मदत आणि सहाय्य",
    supportEmail: "support@careerguide.org",
    docsUrl: "docs.careerguide.org",
    allRightsReserved: "© 2026 करिअरगाईड • सर्व हक्क राखीव.",

    // Admin Portal Translations
    adminPortalTitle: "करिअरगाईड प्रशासक",
    adminPortalSub: "प्रशासकीय पोर्टल",
    adminWelcomeBack: "पुन्हा स्वागत आहे",
    adminToday: "आज",
    adminSearchPlaceholder: "विद्यार्थी, अभ्यासक्रम, लक्ष्य भूमिका शोधा...",
    adminQuickActions: "जलद कृती",
    adminSignOut: "साइन आउट",
    adminViewProfile: "प्रशासक प्रोफाईल",

    // Admin Navigation
    adminNavDashboard: "डॅशबोर्ड",
    adminNavStudents: "विद्यार्थी",
    adminNavAssessments: "मूल्यमापन",
    adminNavCareers: "करिअर",
    adminNavSkills: "कौशल्ये",
    adminNavReports: "अहवाल",
    adminNavSendAnnouncement: "सूचना पाठवा",
    adminNavSettings: "सेटिंग्ज",
    adminNavLogout: "लॉगआउट",

    // Admin Subtitles
    adminSubDashboard: "येथे आज तुमच्या विद्यार्थी मार्गदर्शन प्रणालीचे विहंगावलोकन आहे.",
    adminSubStudents: "विद्यार्थ्यांच्या शैक्षणिक प्रगतीचे व्यवस्थापन, शोध आणि निरीक्षण करा",
    adminSubAssessments: "मूल्यमापन निकाल, गुण आणि विश्लेषण तपासा",
    adminSubCareers: "सर्व उद्योग क्षेत्रे, वेतन मेट्रिक्स आणि कौशल्य आवश्यकता एक्सप्लोर करा",
    adminSubSkills: "तांत्रिक कौशल्ये, कौशल्य अंतर बेंचमार्क आणि अभ्यासक्रम मॅपिंगचे पुनरावलोकन करा",
    adminSubReports: "संस्थात्मक मेट्रिक्स, प्लेसमेंट ट्रेंड्स आणि शैक्षणिक विश्लेषण",
    adminSubSend: "विद्यार्थ्यांसह करिअर संबंधित महत्त्वाच्या अपडेट्स सामायिक करा.",
    adminSubSettings: "प्रशासकीय ओळखपत्रे, सुरक्षा नियम, भाषा आणि देखावा कॉन्फिगर करा",

    // Send Announcement
    sendAnnouncementTitle: "सूचना पाठवा",
    sendAnnouncementSub: "विद्यार्थ्यांसह करिअर संबंधित महत्त्वाच्या अपडेट्स सामायिक करा.",
    announcementTitleLabel: "सूचनेचे शीर्षक",
    announcementTitlePlaceholder: "उदा. आगामी कॅम्पस प्लेसमेंट ड्राइव्ह",
    announcementMessageLabel: "संदेश",
    announcementMessagePlaceholder: "सूचनेचा तपशील, सूचना किंवा अंतिम मुदत प्रविष्ट करा...",
    announcementTypeLabel: "सूचनेचा प्रकार",
    sendToLabel: "कोणाला पाठवा",
    allStudentsOption: "सर्व विद्यार्थी",
    selectedStudentsOption: "निवडलेले विद्यार्थी",
    typeCareerGuidance: "करिअर मार्गदर्शन",
    typeAssessment: "मूल्यमापन",
    typeLearningResources: "अभ्यास साहित्य",
    typePlacement: "प्लेसमेंट",
    typeGeneral: "सामान्य",
    btnSendAnnouncement: "सूचना पाठवा",
    btnSending: "पाठवत आहे...",
    btnClearDraft: "मसुदा पुसा",
    announcementSentSuccess: "सूचना यशस्वीरित्या प्रकाशित केली गेली आणि विद्यार्थ्यांपर्यंत पोहोचवली!",
    announcementTitleReq: "कृपया सूचनेचे शीर्षक प्रविष्ट करा.",
    announcementMsgReq: "कृपया सूचनेचा संदेश प्रविष्ट करा.",
    recentAnnouncementsTitle: "अलीकडील सूचना",
    noRecentAnnouncements: "अद्याप कोणतीही सूचना पाठवलेली नाही. सूचना पाठवण्यासाठी वरील फॉर्म वापरा.",
    colTitle: "शीर्षक",
    colType: "प्रकार",
    colDate: "तारीख",
    colRecipients: "प्राप्तकर्ते",

    // Admin Settings Tabs
    adminTabAccount: "खाते",
    adminTabSecurity: "सुरक्षा आणि गोपनीयता",
    adminTabLanguage: "भाषा",
    adminTabAppearance: "देखावा",
    adminTabAbout: "माहिती",

    // Admin Language Tab
    adminLangHeader: "इंटरफेस भाषा",
    adminLangSub: "प्रशासक पोर्टलमध्ये वापरण्यासाठी भाषा निवडा. इंटरफेस त्वरित बदलतो.",
  },

  es: {
    brandName: "CareerGuide",
    brandSubtitle: "Orientación Profesional",
    systemSubtitle: "Sistema Inteligente de Orientación Profesional",
    menu: "MENÚ",

    dashboard: "Panel",
    myProfile: "Mi Perfil",
    assessment: "Evaluación Profesional",
    careers: "Explorar Carreras",
    recommendations: "Recomendaciones",
    skillGap: "Brecha de Habilidades",
    resources: "Recursos de Aprendizaje",
    roadmap: "Hoja de Ruta",
    readiness: "Preparación Profesional",
    progress: "Mi Progreso",
    resumeAnalyzer: "Analizador de CV",
    settings: "Configuración",
    logout: "Cerrar Sesión",

    notifications: "Notificaciones",
    settingsIcon: "Configuración",
    profileIcon: "Mi Perfil",

    settingsTitle: "Configuración",
    settingsDescription: "Administre su información registrada de estudiante, datos de contacto y preferencias de cuenta",

    tabAccount: "Configuración de Cuenta",
    tabAccountDesc: "Administre identidad estudiantil, información de contacto y preferencias de carrera",
    tabSecurity: "Seguridad y Privacidad",
    tabSecurityDesc: "Credenciales de acceso, verificación de correo/teléfono, gestión de contraseñas y exportación de datos",
    tabNotifications: "Notifications",
    tabNotificationsDesc: "Controle cómo recibe las notificaciones.",
    tabLanguage: "Idioma",
    tabLanguageDesc: "Establezca el idioma de visualización de la aplicación en toda la plataforma",
    tabAppearance: "Apariencia",
    tabAppearanceDesc: "Personalice el modo de tema (Claro, Oscuro, Predeterminado)",
    tabAbout: "Acerca de Career Guide",
    tabAboutDesc: "Descripción general de la plataforma, versión, compromiso de privacidad y soporte",

    studentProfileSummary: "Resumen del Perfil Estudiantil",
    fullName: "Nombre Completo",
    studentId: "ID de Estudiante",
    registeredEmail: "Correo Registrado",
    phoneNumber: "Número de Teléfono",
    academicProgram: "Programa Académico",
    targetRole: "Rol Objetivo",
    editInProfile: "Editar en Mi Perfil →",
    manageSecurity: "Gestionar Seguridad →",
    notConfigured: "No configurado",
    careerPreferences: "Preferencias de Carrera",
    careerPrefsDesc: "Configure roles objetivo, industrias preferidas y acuerdos laborales",
    preferredWorkMode: "Modalidad de Trabajo Preferida",
    employmentType: "Tipo de Empleo",
    willingToRelocate: "Dispuesto a Reubicarse",
    targetIndustry: "Industria Preferida",
    expectedSalary: "Experiencia / Rango Salarial Esperado",
    savePreferences: "Guardar Preferencias",

    accountCredentials: "Credenciales de la Cuenta",
    verifiedBadge: "✓ Verificado",
    manageEmail: "Gestionar Correo",
    addEmail: "Agregar Correo",
    managePhone: "Gestionar Teléfono",
    addPhone: "Agregar Teléfono",
    changePhoneNumber: "Cambiar Número de Teléfono",
    addPhoneNumber: "Agregar Número de Teléfono",
    noPhoneAdded: "Ningún número de teléfono agregado",
    savePhoneNumber: "Guardar Número de Teléfono",
    saveChanges: "Guardar Cambios",
    currentNumber: "Número Actual",
    newPhoneNumber: "Nuevo Número de Teléfono",
    mobileNumber: "Número Móvil",
    countryCode: "Código de País",
    phoneAddedSuccess: "Número de teléfono agregado exitosamente",
    phoneUpdatedSuccess: "Número de teléfono actualizado exitosamente",
    passwordAndAuth: "Contraseña y Autenticación",
    password: "Contraseña",
    passwordSub: "Protegido con encriptación hash BCrypt y enlaces de verificación seguros",
    changePassword: "Cambiar Contraseña",
    twoFactorAuth: "Autenticación de Dos Factores (2FA)",
    twoFactorSub: "Requerir un OTP por correo al iniciar sesión desde un dispositivo nuevo",
    activeSessions: "Dispositivos y Sesiones Activas",
    terminateSessions: "Cerrar Otras Sesiones",
    thisDevice: "Este Dispositivo",
    privacyGovernance: "Privacidad y Gobernanza de Datos",
    recruiterVisibility: "Visibilidad para Reclutadores",
    recruiterVisibilitySub: "Permitir a reclutadores verificados ver su perfil e insignias de habilidades",
    aiDataSharing: "Optimización de Recomendaciones IA",
    aiDataSharingSub: "Permitir que nuestro motor de IA refine las hojas de ruta con datos anónimos",
    activityTracking: "Seguimiento de Actividad",
    activityTrackingSub: "Registrar búsquedas de carreras para personalizar recomendaciones",
    personalDataExport: "Exportación de Datos Personales",
    downloadPdfBtn: "Descargar Mis Datos (PDF)",
    downloadPdfDesc: "Generar un informe PDF estructurado e imprimible con su perfil, habilidades y progreso",
    accountDeletion: "Eliminación de Cuenta",
    deleteAccountBtn: "Eliminar Cuenta",
    deleteAccountDesc: "Elimine permanentemente su perfil, evaluaciones y progreso. Esta acción es irreversible.",

    unread: "no leídas",
    showingNotifications: "Mostrando {count} notificaciones ({unread} no leídas)",
    markAllRead: "✓ Marcar todas como leídas",
    clearAll: "🗑️ Borrar todas",
    noNotifications: "No hay notificaciones en este momento",
    noNotificationsDesc: "¡Todo al día! Las nuevas recomendaciones de carrera aparecerán aquí.",
    channelPreferences: "Canales de Notificación",
    inAppChannel: "Avisos en la Aplicación",
    inAppChannelSub: "Alertas instantáneas en el panel de control",
    emailChannel: "Notificaciones por Correo",
    emailChannelSub: "Reciba actualizaciones de carreras en su correo",
    weeklyDigest: "Resumen Semanal de Carrera",
    weeklyDigestSub: "Resumen semanal de recomendaciones e hitos",
    jobAlerts: "Alertas de Empleo e Pasantías",
    jobAlertsSub: "Alertas en tiempo real de nuevas oportunidades laborales",

    appLanguageTitle: "Idioma de la Aplicación",
    appLanguageDesc: "Elija su idioma preferido para la interfaz y orientación profesional.",

    themeMode: "Modo de Tema",
    lightMode: "Modo Claro",
    lightModeDesc: "Tema limpio y de alto contraste",
    darkMode: "Modo Oscuro",
    darkModeDesc: "Interfaz oscura y moderna, cómoda para la vista",
    systemMode: "Predeterminado del Sistema",
    systemModeDesc: "Se sincroniza automáticamente con el modo de su dispositivo",

    aboutHeader: "Plataforma Inteligente de Orientación Profesional",
    aboutTagline: "Capacitando a estudiantes con descubrimiento de carreras impulsado por IA y hojas de ruta personalizadas.",
    aboutVersion: "Versión 2.4.0 • Versión de Producción",
    coreCapabilities: "Capacidades Clave",
    cap1Title: "Coincidencia de Carrera Personalizada",
    cap1Desc: "Conecta intereses y competencias con trayectorias profesionales líderes.",
    cap2Title: "Hoja de Ruta Estructurada en 7 Fases",
    cap2Desc: "Guía paso a paso desde conceptos fundamentales hasta entrevistas.",
    cap3Title: "Centro de Brecha de Habilidades y Recursos",
    cap3Desc: "Identifica qué habilidades le faltan y recomienda recursos gratuitos seleccionados.",
    cap4Title: "Preparación Profesional Verificada",
    cap4Desc: "Evalúa la solidez del perfil y proyectos para medir la preparación para el empleo.",
    privacyTrust: "Privacidad, Confianza y Seguridad",
    privacyTrustDesc: "CareerGuide está comprometido con la protección rigurosa de los datos estudiantiles.",
    helpSupport: "Ayuda y Soporte",
    supportEmail: "support@careerguide.org",
    docsUrl: "docs.careerguide.org",
    allRightsReserved: "© 2026 CareerGuide • Todos los derechos reservados.",

    // Admin Portal Translations
    adminPortalTitle: "CareerGuide Administrador",
    adminPortalSub: "Portal Administrativo",
    adminWelcomeBack: "Bienvenido de nuevo",
    adminToday: "Hoy",
    adminSearchPlaceholder: "Buscar estudiantes, programas, roles...",
    adminQuickActions: "Acciones rápidas",
    adminSignOut: "Cerrar sesión",
    adminViewProfile: "Perfil de administrador",

    // Admin Navigation
    adminNavDashboard: "Panel",
    adminNavStudents: "Estudiantes",
    adminNavAssessments: "Evaluaciones",
    adminNavCareers: "Carreras",
    adminNavSkills: "Habilidades",
    adminNavReports: "Informes",
    adminNavSendAnnouncement: "Enviar anuncio",
    adminNavSettings: "Configuración",
    adminNavLogout: "Cerrar sesión",

    // Admin Subtitles
    adminSubDashboard: "Esto es lo que está sucediendo en su sistema de orientación hoy.",
    adminSubStudents: "Administre, busque y supervise el progreso académico de los estudiantes",
    adminSubAssessments: "Revise los resultados de evaluaciones, puntuaciones y análisis",
    adminSubCareers: "Explore todos los sectores, métricas salariales y habilidades requeridas",
    adminSubSkills: "Revise las competencias técnicas, brechas y mapeo curricular",
    adminSubReports: "Métricas institucionales, tendencias de inserción laboral y análisis académico",
    adminSubSend: "Comparta actualizaciones importantes sobre carreras con los estudiantes.",
    adminSubSettings: "Configure credenciales de administrador, seguridad, idioma y apariencia",

    // Send Announcement
    sendAnnouncementTitle: "Enviar anuncio",
    sendAnnouncementSub: "Comparta actualizaciones importantes sobre carreras con los estudiantes.",
    announcementTitleLabel: "Título del anuncio",
    announcementTitlePlaceholder: "p. ej. Próxima jornada de reclutamiento",
    announcementMessageLabel: "Mensaje",
    announcementMessagePlaceholder: "Ingrese detalles, instrucciones o plazos del anuncio...",
    announcementTypeLabel: "Tipo de anuncio",
    sendToLabel: "Enviar a",
    allStudentsOption: "Todos los estudiantes",
    selectedStudentsOption: "Estudiantes seleccionados",
    typeCareerGuidance: "Orientación profesional",
    typeAssessment: "Evaluación",
    typeLearningResources: "Recursos de aprendizaje",
    typePlacement: "Colocación laboral",
    typeGeneral: "General",
    btnSendAnnouncement: "Enviar anuncio",
    btnSending: "Enviando...",
    btnClearDraft: "Borrar borrador",
    announcementSentSuccess: "¡Anuncio publicado y entregado con éxito a los estudiantes!",
    announcementTitleReq: "Por favor ingrese el título del anuncio.",
    announcementMsgReq: "Por favor ingrese el mensaje del anuncio.",
    recentAnnouncementsTitle: "Anuncios recientes",
    noRecentAnnouncements: "Aún no se han publicado anuncios. Utilice el formulario superior para publicar uno.",
    colTitle: "Título",
    colType: "Tipo",
    colDate: "Fecha",
    colRecipients: "Destinatarios",

    // Admin Settings Tabs
    adminTabAccount: "Cuenta",
    adminTabSecurity: "Seguridad y privacidad",
    adminTabLanguage: "Idioma",
    adminTabAppearance: "Apariencia",
    adminTabAbout: "Acerca de",

    // Admin Language Tab
    adminLangHeader: "Idioma de interfaz",
    adminLangSub: "Elija el idioma del panel de administración. La interfaz se actualiza al instante.",
  },
};

export function getLanguage() {
  try {
    return localStorage.getItem("app_language") || "en";
  } catch {
    return "en";
  }
}

export function setLanguage(lang) {
  try {
    localStorage.setItem("app_language", lang);
  } catch {}
  window.dispatchEvent(new CustomEvent("appLanguageChanged", { detail: lang }));
}

export function t(key, langOverride) {
  const lang = langOverride || getLanguage();
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key] || key;
}

export function useLanguage() {
  const [lang, setLangState] = useState(getLanguage);

  useEffect(() => {
    const handler = (e) => {
      setLangState(e.detail || getLanguage());
    };
    window.addEventListener("appLanguageChanged", handler);
    return () => window.removeEventListener("appLanguageChanged", handler);
  }, []);

  return {
    lang,
    t: (key) => t(key, lang),
    setLanguage,
  };
}

// Global Theme Helpers
export function getTheme() {
  try {
    return localStorage.getItem("app_theme") || "system";
  } catch {
    return "system";
  }
}

export function applyTheme(theme) {
  try {
    localStorage.setItem("app_theme", theme);
  } catch {}

  const root = document.documentElement;
  if (theme === "dark") {
    root.setAttribute("data-theme", "dark");
  } else if (theme === "light") {
    root.setAttribute("data-theme", "light");
  } else {
    // system
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", prefersDark ? "dark" : "light");
  }

  window.dispatchEvent(new CustomEvent("appThemeChanged", { detail: theme }));
}

export function initTheme() {
  const current = getTheme();
  applyTheme(current);

  if (window.matchMedia) {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", () => {
      const active = getTheme();
      if (active === "system") {
        applyTheme("system");
      }
    });
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState(getTheme);

  useEffect(() => {
    const handler = (e) => {
      setThemeState(e.detail || getTheme());
    };
    window.addEventListener("appThemeChanged", handler);
    return () => window.removeEventListener("appThemeChanged", handler);
  }, []);

  return {
    theme,
    applyTheme,
  };
}
