import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const PROJECTS_FILE = path.join(DATA_DIR, "projects.json");

export interface Project {
    _id: string;
    title: string;
    studentName: string;
    college: string;
    description: string;
    price: string;
    tags: string[];
    imageUrl?: string;
    videoUrl?: string;
    createdAt: string;
}

async function ensureDataDir() {
    try {
        await fs.access(DATA_DIR);
    } catch {
        await fs.mkdir(DATA_DIR, { recursive: true });
    }
}

async function ensureProjectsFile() {
    await ensureDataDir();
    try {
        await fs.access(PROJECTS_FILE);
    } catch {
        // Create with initial Dummy Data to save time!
        const initialData = [
            {
                _id: "1",
                title: "AI Study Buddy",
                studentName: "Alice Johnson",
                college: "MIT",
                description: "An AI-powered personalized study planner and scheduling assistant.",
                price: "100 INR",
                tags: ["AI", "Education", "Web App"],
                imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
                createdAt: new Date().toISOString()
            },
            {
                _id: "2",
                title: "Eco-Tracker",
                studentName: "Rahul Kumar",
                college: "IIT Bombay",
                description: "IoT device and app to track household energy consumption in real-time.",
                price: "150 INR",
                tags: ["IoT", "Sustainability", "Hardware"],
                imageUrl: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
                createdAt: new Date().toISOString()
            },
            {
                _id: "3",
                title: "Design Portfolio Template",
                studentName: "Sonia G",
                college: "NID",
                description: "A stunning, minimalist portfolio website template for designers.",
                price: "100 INR",
                tags: ["Design", "Template", "React"],
                imageUrl: "https://images.unsplash.com/photo-1545235617-9465d2a55698?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
                createdAt: new Date().toISOString()
            },
            {
                _id: "4",
                title: "Smart Garden System",
                studentName: "David Chen",
                college: "Stanford",
                description: "Automated watering and monitoring system for indoor plants.",
                price: "200 INR",
                tags: ["IoT", "Gardening", "Arduino"],
                imageUrl: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=500&auto=format&fit=crop&q=60",
                createdAt: new Date().toISOString()
            },
            {
                _id: "5",
                title: "Blockchain Voting App",
                studentName: "Priya Sharma",
                college: "BITS Pilani",
                description: "Secure and transparent voting application using Ethereum blockchain.",
                price: "300 INR",
                tags: ["Blockchain", "Web3", "Security"],
                imageUrl: "https://images.unsplash.com/photo-1639322537228-ad71e4867921?w=500&auto=format&fit=crop&q=60",
                createdAt: new Date().toISOString()
            }
        ];
        await fs.writeFile(PROJECTS_FILE, JSON.stringify(initialData, null, 2));
    }
}

export async function readProjects(): Promise<Project[]> {
    await ensureProjectsFile();
    const data = await fs.readFile(PROJECTS_FILE, "utf-8");
    return JSON.parse(data);
}

export async function writeProjects(projects: Project[]) {
    await ensureProjectsFile();
    await fs.writeFile(PROJECTS_FILE, JSON.stringify(projects, null, 2));
}

export async function addProject(project: Omit<Project, "_id" | "createdAt">): Promise<Project> {
    const projects = await readProjects();
    const newProject: Project = {
        ...project,
        _id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString()
    };
    projects.unshift(newProject);
    await writeProjects(projects);
    return newProject;
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
    const projects = await readProjects();
    const index = projects.findIndex(p => p._id === id);

    if (index === -1) return null;

    const updatedProject = { ...projects[index], ...updates };
    projects[index] = updatedProject;

    await writeProjects(projects);
    return updatedProject;
}
