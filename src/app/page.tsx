"use client";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FeatureCard from "@/components/FeatureCard";
import {
    Users,
    Briefcase,
    LayoutDashboard,
    ShoppingBag,
    Banknote,
    BookOpen,
    Video,
    LineChart,
    Calendar,
    Trophy,
    Award,
    UserPlus,
    Bot,
    Bell,
    Plane
} from "lucide-react";

export default function Home() {
    const features = [
        {
            title: "Faculty & Senior Mentorship",
            description: "Connect with faculty and seniors. Filter by experience, view reviews, and book paid sessions for guidance.",
            icon: Users,
        },
        {
            title: "Pro Mentorship",
            description: "Real-world projects from industry professionals. Gain experience, earn rewards, and get recommendation letters.",
            icon: Briefcase,
        },
        {
            title: "Student Dashboard",
            description: "Track your performance, participation, and college rank. Visualize your growth with graphical analytics.",
            icon: LayoutDashboard,
        },
        {
            title: "Project Marketplace",
            description: "Monetize your work. List and sell your websites, tools, and solutions to a broader audience.",
            icon: ShoppingBag,
        },
        {
            title: "Pay-for-Work",
            description: "Outsource tasks or earn by completing them. Perfect for assignments, notes, and project building.",
            icon: Banknote,
        },
        {
            title: "Notes Marketplace",
            description: "Buy and sell top-rated notes and project books. Rated and reviewed by the community.",
            icon: BookOpen,
        },
        {
            title: "Course Marketplace",
            description: "Teach or learn. Upload video courses and utilize our AI summarizer for efficient learning, explains in regional language with real communication exprience.",
            icon: Video,
        },
        {
            title: "Performance Tracker",
            description: "AI-driven analytics for colleges. Monitor student performance for NAAC scoring and placement shortlisting.",
            icon: LineChart,
        },
        {
            title: "Social Events",
            description: "Discover and join inter-college events. Network with peers based on skills and interests.",
            icon: Calendar,
        },
        {
            title: "Hackathon Hosting",
            description: "AI-powered event management. Coordinate updates, registrations, and details effortlessly.",
            icon: Trophy,
        },
        {
            title: "Post-Event Market",
            description: "Complete event solutions: payments, QR entry, and auto-generated verifiable certificates.",
            icon: Award,
        },
        {
            title: "Team Matching",
            description: "Find your dream team. AI-assisted matching for hackathons based on skills and availability.",
            icon: UserPlus,
        },
        {
            title: "Agentic Builders",
            description: "Custom tools like resume builders, GitHub & LinkedIn automation with AI chat. Paid & free tiers available (starts @ ₹10).",
            icon: Bot,
        },
        {
            title: "AI Memory Assistant",
            description: "Free tier smart reminder. Tracks daily tasks, names, events, and conversations to help you remember everything easily.",
            icon: Bell,
        },
        {
            title: "Travel & Services",
            description: "Book tickets (train, bus, flight) for students & participants traveling to hackathons, summits, and events. AI booking feature for automate ticket booking at best at custom time and day with best price.",
            icon: Plane,
        },
    ];

    return (
        <main className="min-h-screen bg-neon-dark text-white selection:bg-neon-cyan selection:text-neon-dark">
            <Navbar />
            <Hero />

            <section className="py-20 px-4 relative overflow-hidden">
                {/* Galaxy Background - Positioned relative to section, behind everything */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[40%] w-[600px] h-[600px] md:w-[1500px] md:h-[1500px] opacity-60 pointer-events-none z-0 mix-blend-screen">
                    <img
                        src="/Loop Space GIF by xponentialdesign.gif"
                        alt="Galaxy Background"
                        className="w-full h-full object-contain animate-pulse-slow"
                    />
                </div>

                {/* Global Network - Bottom Left */}
                <div className="absolute bottom-[20px] left-0 w-full h-[500px] md:h-[900px] opacity-40 pointer-events-none z-0 mix-blend-screen [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]">
                    <video
                        src="/globalNetwork.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Network - Bottom Right */}
                <div className="absolute bottom-[calc(10%_+_162px)] -right-[5%] w-[400px] h-[400px] md:w-[700px] md:h-[700px] opacity-30 pointer-events-none z-0 mix-blend-screen [mask-image:radial-gradient(circle,black_50%,transparent_100%)]">
                    <video
                        src="/network.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                    />
                </div>

                <div className="max-w-6xl mx-auto relative z-10">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4">
                            Powering the{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">
                                Next Gen
                            </span>
                        </h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Everything you need to learn, build, and grow in one ecosystem.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => (
                            <FeatureCard
                                key={index}
                                title={feature.title}
                                description={feature.description}
                                icon={feature.icon}
                                delay={index * 0.1}
                            />
                        ))}
                    </div>
                </div>
            </section>
        </main>
    );
}
