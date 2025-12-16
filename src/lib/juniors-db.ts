import fs from 'fs';
import path from 'path';

export interface Junior {
    id: string;
    name: string;
    role: string; // e.g., "Aspiring Developer", "Student"
    college: string;
    year: string; // "1st Year", "2nd Year"
    stream: string; // "CSE", "ECE", etc.
    degree: string; // "B.Tech", "M.Tech"
    rating: number; // 0-5 (Maybe eagerness or activity score?)
    reviewsCount: number;
    skills: string[]; // Skills they are learning
    bio: string;
    avatar: string;
    isFollowed: boolean; // For current user context (mock)
}

const DB_PATH = path.join(process.cwd(), 'data', 'juniors.json');

// Seed Data
const seedData: Junior[] = [
    {
        id: "j1",
        name: "Aarav Patel",
        role: "Aspiring Web Dev",
        college: "IIT Bombay",
        year: "1st Year",
        stream: "CSE",
        degree: "B.Tech",
        rating: 4.5,
        reviewsCount: 5,
        skills: ["HTML", "CSS", "JavaScript"],
        bio: "Looking for guidance in Web Development. Eager to learn React.",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aarav",
        isFollowed: false
    },
    {
        id: "j2",
        name: "Isha Singh",
        role: "Data Science Enthusiast",
        college: "NIT Trichy",
        year: "2nd Year",
        stream: "ECE",
        degree: "B.Tech",
        rating: 4.8,
        reviewsCount: 12,
        skills: ["Python", "Pandas", "Stats"],
        bio: "Love data! Need help with advanced Machine Learning concepts.",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Isha",
        isFollowed: true
    },
    {
        id: "j3",
        name: "Rohan Kumar",
        role: "Competitive Coder",
        college: "BITS Pilani",
        year: "1st Year",
        stream: "CSE",
        degree: "B.Tech",
        rating: 4.7,
        reviewsCount: 8,
        skills: ["C++", "Algorithms", "DS"],
        bio: "Grinding LeetCode daily. Looking for a CP mentor.",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rohan",
        isFollowed: false
    },
    {
        id: "j4",
        name: "Ananya Gupta",
        role: "UI/UX Beginner",
        college: "NIFT Delhi",
        year: "2nd Year",
        stream: "Design",
        degree: "B.Des",
        rating: 4.9,
        reviewsCount: 15,
        skills: ["Figma", "Sketch", "Color Theory"],
        bio: "Want to move into Product Design. Need portfolio reviews.",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ananya",
        isFollowed: false
    },
    {
        id: "j5",
        name: "Karthik R",
        role: "Robotics Student",
        college: "IIT Madras",
        year: "1st Year",
        stream: "Mechanical",
        degree: "B.Tech",
        rating: 4.6,
        reviewsCount: 6,
        skills: ["Arduino", "ROS", "Python"],
        bio: "Building bots! Looking for seniors in Robotics club.",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Karthik",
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

export const getJuniors = (): Junior[] => {
    ensureDB();
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
};

export const toggleFollowJunior = (id: string): Junior | null => {
    ensureDB();
    const juniors = getJuniors();
    const index = juniors.findIndex(j => j.id === id);
    if (index !== -1) {
        juniors[index].isFollowed = !juniors[index].isFollowed;
        fs.writeFileSync(DB_PATH, JSON.stringify(juniors, null, 2));
        return juniors[index];
    }
    return null;
};
