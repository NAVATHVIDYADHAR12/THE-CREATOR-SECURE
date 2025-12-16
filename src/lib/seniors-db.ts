import fs from 'fs';
import path from 'path';

export interface Senior {
    id: string;
    name: string;
    role: string; // e.g., "Full Stack Developer", "Data Scientist"
    college: string;
    year: string; // "3rd Year", "4th Year", "Alumni"
    stream: string; // "CSE", "ECE", etc.
    degree: string; // "B.Tech", "M.Tech", "MBA"
    rating: number; // 0-5
    reviewsCount: number;
    skills: string[];
    bio: string;
    avatar: string;
    isFollowed: boolean; // For current user context (mock)
}

const DB_PATH = path.join(process.cwd(), 'data', 'seniors.json');

// Seed Data
const seedData: Senior[] = [
    {
        id: "s1",
        name: "Aravind Gupta",
        role: "System Architect",
        college: "IIT Bombay",
        year: "4th Year",
        stream: "CSE",
        degree: "B.Tech",
        rating: 4.8,
        reviewsCount: 124,
        skills: ["System Design", "Go", "Kubernetes"],
        bio: "Mentoring juniors in scalable backend systems. Interned at Google.",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aravind",
        isFollowed: false
    },
    {
        id: "s2",
        name: "Priya Sharma",
        role: "AI Researcher",
        college: "IIT Delhi",
        year: "Alumni",
        stream: "CSE",
        degree: "M.Tech",
        rating: 4.9,
        reviewsCount: 89,
        skills: ["PyTorch", "NLP", "Machine Learning"],
        bio: "Researching LLMs. Can help with thesis and publication guidance.",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
        isFollowed: true
    },
    {
        id: "s3",
        name: "Rahul Verma",
        role: "Frontend Ninja",
        college: "NIT Trichy",
        year: "3rd Year",
        stream: "ECE",
        degree: "B.Tech",
        rating: 4.5,
        reviewsCount: 45,
        skills: ["React", "Next.js", "Tailwind"],
        bio: "Passionate about UI/UX. Let's build beautiful performant apps.",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul",
        isFollowed: false
    },
    {
        id: "s4",
        name: "Sneha Reddy",
        role: "Product Manager",
        college: "IIM Ahmedabad",
        year: "2nd Year",
        stream: "Management",
        degree: "MBA",
        rating: 4.7,
        reviewsCount: 67,
        skills: ["Product Strategy", "User Research", "Agile"],
        bio: "Transitioned from Dev to PM. Ask me about cracking PM interviews.",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha",
        isFollowed: false
    },
    {
        id: "s5",
        name: "Vikram Singh",
        role: "Cyber Security Expert",
        college: "BITS Pilani",
        year: "4th Year",
        stream: "EEE",
        degree: "B.Tech",
        rating: 4.6,
        reviewsCount: 32,
        skills: ["Ethical Hacking", "Network Security", "Cryptography"],
        bio: "Bug bounty hunter. Securing the web one endpoint at a time.",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram",
        isFollowed: false
    }
];

// Ensure DB exists
const ensureDB = () => {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify(seedData, null, 2));
    }
};

export const getSeniors = (): Senior[] => {
    ensureDB();
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
};

export const toggleFollowSenior = (id: string): Senior | null => {
    ensureDB();
    const seniors = getSeniors();
    const index = seniors.findIndex(s => s.id === id);
    if (index !== -1) {
        seniors[index].isFollowed = !seniors[index].isFollowed;
        fs.writeFileSync(DB_PATH, JSON.stringify(seniors, null, 2));
        return seniors[index];
    }
    return null;
};
