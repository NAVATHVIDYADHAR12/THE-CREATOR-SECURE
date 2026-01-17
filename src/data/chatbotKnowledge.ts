export interface QAItem {
    question: string;
    answer: string;
    keywords: string[];
}

export const knowledgeBase: QAItem[] = [
    // From features_qa.md
    {
        question: "How does the QR Verification work?",
        answer: "When you register and pay for an event, the system automatically generates a unique QR code. This QR code contains a signed, encrypted token with your ticket details. At the venue, organizers use the Gate App to scan this code. The app can verify the signature even without an internet connection, ensuring fast and secure entry.",
        keywords: ["qr", "verification", "work", "code", "scan", "entry", "gate"]
    },
    {
        question: "What is the Offline Bundle?",
        answer: "The Offline Bundle is a downloadable file that event organizers can save to their Gate App before the event. It contains a list of all valid tickets in a secure, hashed format. This allows the Gate App to verify attendees instantly even if the wifi goes down at the venue.",
        keywords: ["offline", "bundle", "internet", "wifi", "gate", "verify", "attendees"]
    },
    {
        question: "How do Certificates work?",
        answer: "Once an event is completed, the organizer approves the results in the Admin Panel. The system then automatically generates personalized certificates for all eligible participants and delivers them directly to their Student Profile Dashboard. You can download them anytime.",
        keywords: ["certificate", "work", "download", "profile", "dashboard", "eligible"]
    },
    {
        question: "What happens if I lose my internet connection at the gate?",
        answer: "No problem! The Gate App is designed to work offline. It will switch to using the locally stored 'Offline Bundle' to verify tickets. Once you're back online, it will automatically sync the attendance logs with the server.",
        keywords: ["internet", "connection", "lose", "offline", "gate", "sync"]
    },
    {
        question: "Can I get a refund if I cancel?",
        answer: "Refund policies are set by the individual event organizers. You should check the specific 'Rules & Regulations' section on the event page before registering.",
        keywords: ["refund", "cancel", "money", "back", "policy"]
    },
    {
        question: "Is my payment information safe?",
        answer: "Yes, absolutely. We use Razorpay for processing payments. We do not store your credit card or bank details on our servers. All transactions are secured with industry-standard encryption.",
        keywords: ["payment", "safe", "secure", "razorpay", "card", "bank", "info"]
    },

    // From general_overview.md
    {
        question: "What is ConnectSphere (CS.Edu)?",
        answer: "ConnectSphere is the ultimate AI-powered ecosystem designed for student innovation and event management in educational institutions. It is a comprehensive platform that bridges the gap between students, event organizers, and colleges.",
        keywords: ["connectsphere", "cs.edu", "what", "is", "platform", "ecosystem"]
    },
    {
        question: "What is the core value for organizers?",
        answer: "It eliminates manual overhead by automating registration, payment tracking, QR pass generation, offline gate verification, and certificate distribution. We call this 'EventOps™'.",
        keywords: ["organizers", "value", "benefit", "eventops", "automation"]
    },
    {
        question: "What is the core value for students?",
        answer: "It provides a centralized, affordable platform to find teammates, join hackathons, build skills, and receive mentorship.",
        keywords: ["students", "value", "benefit", "teammates", "hackathons", "mentorship"]
    },
    {
        question: "What are the key features?",
        answer: "Key features include AI-Powered EventOps, One-Click Registration, Secure QR Passes, Offline Gate Verification, Automated Certificates, Meet-up Marketplace, and a Secure Vault.",
        keywords: ["features", "key", "what", "include", "capabilities"]
    },

    // From pricing_and_tokens.md
    {
        question: "What are AI Tokens?",
        answer: "AI Tokens are the currency used to access premium AI features on the platform. Every student gets a starter balance, and you can purchase more token packs as needed.",
        keywords: ["ai", "tokens", "currency", "premium", "features"]
    },
    {
        question: "What can I use AI Tokens for?",
        answer: "You can use tokens for the AI Resume Writer, LinkedIn Post Generator, GitHub Automation Planner, and Event Q&A assistant.",
        keywords: ["use", "tokens", "for", "resume", "linkedin", "github", "planner"]
    },
    {
        question: "How much do tokens cost?",
        answer: "We offer affordable packs: Starter Pack (₹20), Pro Pack (₹50), and Power Pack (₹100).",
        keywords: ["cost", "price", "how", "much", "packs", "starter", "pro", "power"]
    },
    {
        question: "Do I need tokens to register for events?",
        answer: "No. Event registration fees are separate and determined by the organizer. Tokens are only for using the extra AI productivity tools.",
        keywords: ["need", "tokens", "register", "events", "fee"]
    }
];
