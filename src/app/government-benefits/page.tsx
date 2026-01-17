"use client";

import { motion } from "framer-motion";
import {
    Database,
    Brain,
    Server,
    FileCode,
    Globe,
    Shield,
    Workflow,
    BookOpen,
    GraduationCap,
    Rocket,
    FileCheck,
    Building2,
    Award,
    ChevronDown,
    ChevronUp,
    ExternalLink,
    MessageCircle,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import DomainChatbotModal from "@/components/government/DomainChatbotModal";

interface CollapsibleSectionProps {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    defaultOpen?: boolean;
}

interface DomainInfo {
    id: string;
    label: string;
    color: string;
    description: string;
    sampleQuestions: string[];
    icon: typeof GraduationCap;
}

const domains: DomainInfo[] = [
    {
        id: "scholarship",
        icon: GraduationCap,
        label: "Scholarships",
        color: "from-blue-400 to-cyan-500",
        description: "government scholarships, NSP schemes, eligibility criteria, and application deadlines",
        sampleQuestions: [
            "What scholarships are available for SC/ST students?",
            "What is the income limit for Pre-Matric Scholarship?",
            "How to apply on NSP portal?",
        ]
    },
    {
        id: "startup",
        icon: Rocket,
        label: "Startup India",
        color: "from-purple-400 to-pink-500",
        description: "Startup India registration, tax exemptions (80IAC, Section 56), and funding schemes",
        sampleQuestions: [
            "How to get DPIIT recognition?",
            "What is the 80IAC tax exemption?",
            "How to apply for Seed Fund?",
        ]
    },
    {
        id: "patent",
        icon: FileCheck,
        label: "Patents & IP",
        color: "from-green-400 to-emerald-500",
        description: "patent filing procedures, trademark registration, and IP India rules",
        sampleQuestions: [
            "How to file a patent in India?",
            "What are the patent filing fees?",
            "How long does patent approval take?",
        ]
    },
    {
        id: "msme",
        icon: Building2,
        label: "MSME Benefits",
        color: "from-orange-400 to-red-500",
        description: "MSME registration, Udyam portal, subsidies, and government schemes for small businesses",
        sampleQuestions: [
            "How to register on Udyam portal?",
            "What are CGTMSE loan guarantees?",
            "What subsidies are available for MSMEs?",
        ]
    },
    {
        id: "certification",
        icon: Award,
        label: "Certifications",
        color: "from-yellow-400 to-amber-500",
        description: "government certifications, BIS marks, FSSAI licensing, and compliance requirements",
        sampleQuestions: [
            "How to get BIS certification?",
            "What is FSSAI license process?",
            "Which certifications do I need for export?",
        ]
    },
];

function CollapsibleSection({ title, icon, children, defaultOpen = false }: CollapsibleSectionProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden mb-6"
        >
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-neon-cyan to-neon-purple rounded-lg">
                        {icon}
                    </div>
                    <h2 className="text-xl font-bold text-white">{title}</h2>
                </div>
                {isOpen ? <ChevronUp className="text-gray-400" /> : <ChevronDown className="text-gray-400" />}
            </button>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="px-6 pb-6 text-gray-300"
                >
                    {children}
                </motion.div>
            )}
        </motion.div>
    );
}

function CodeBlock({ children, language = "sql" }: { children: string; language?: string }) {
    return (
        <div className="relative my-4">
            <div className="absolute top-2 right-2 text-xs text-gray-500 uppercase">{language}</div>
            <pre className="bg-black/50 border border-white/10 rounded-lg p-4 overflow-x-auto text-sm font-mono text-neon-cyan">
                <code>{children}</code>
            </pre>
        </div>
    );
}

function DataTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
    return (
        <div className="overflow-x-auto my-4">
            <table className="w-full border-collapse">
                <thead>
                    <tr className="bg-neon-purple/20">
                        {headers.map((header, i) => (
                            <th key={i} className="border border-white/10 px-4 py-2 text-left text-white font-semibold">
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, i) => (
                        <tr key={i} className="hover:bg-white/5">
                            {row.map((cell, j) => (
                                <td key={j} className="border border-white/10 px-4 py-2 text-gray-300">
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function GovernmentBenefitsPage() {
    const [selectedDomain, setSelectedDomain] = useState<DomainInfo | null>(null);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const handleDomainClick = (domain: DomainInfo) => {
        setSelectedDomain(domain);
        setIsChatOpen(true);
    };

    return (
        <div className="min-h-screen bg-black text-white pt-24 px-4 sm:px-8 pb-16 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-purple/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-cyan/20 rounded-full blur-[120px]" />
                <div className="absolute top-[50%] left-[50%] w-[30%] h-[30%] bg-blue-500/10 rounded-full blur-[100px]" />
            </div>

            <div className="relative z-10 max-w-6xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-neon-cyan/10 border border-neon-cyan/30 rounded-full text-neon-cyan text-sm mb-6">
                        <Globe size={16} />
                        <span>Technical Implementation Report</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-cyan via-white to-neon-purple mb-4 leading-tight">
                        Strategic Architecture for a Unified
                        <br />
                        Government Services Intelligence Platform
                    </h1>
                    <p className="text-lg text-gray-400 max-w-3xl mx-auto">
                        A comprehensive technical roadmap for constructing a decentralized, real-time aggregation platform
                        for Scholarships, Business Loans, Startup Funds, Patent Rules, and Certifications.
                    </p>
                </motion.div>

                {/* Interactive Domain Cards */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-8"
                >
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <MessageCircle className="text-neon-cyan" size={20} />
                        <p className="text-sm text-gray-400">Click any domain below to chat with its AI assistant</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {domains.map((domain, index) => (
                            <motion.button
                                key={domain.id}
                                onClick={() => handleDomainClick(domain)}
                                whileHover={{ scale: 1.05, y: -5 }}
                                whileTap={{ scale: 0.98 }}
                                className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-4 text-center hover:border-white/30 transition-all cursor-pointer group relative overflow-hidden"
                            >
                                <div className={`absolute inset-0 bg-gradient-to-br ${domain.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                                <div className={`w-12 h-12 mx-auto rounded-full bg-gradient-to-br ${domain.color} flex items-center justify-center mb-2 group-hover:scale-110 transition-transform relative z-10`}>
                                    <domain.icon className="text-white" size={24} />
                                </div>
                                <span className="text-sm text-gray-300 relative z-10">{domain.label}</span>
                                <div className="mt-2 flex items-center justify-center gap-1 text-xs text-neon-cyan opacity-0 group-hover:opacity-100 transition-opacity">
                                    <MessageCircle size={12} />
                                    <span>Ask AI</span>
                                </div>
                            </motion.button>
                        ))}
                    </div>
                </motion.div>

                {/* Section 1: Executive Context */}
                <CollapsibleSection
                    title="1. Executive Context: The Imperative for Digital Aggregation"
                    icon={<BookOpen className="text-white" size={20} />}
                    defaultOpen={true}
                >
                    <p className="mb-4">
                        The digital transformation of the Indian public sector has precipitated a paradigm shift in how
                        government-to-citizen (G2C) and government-to-business (G2B) services are delivered. Initiatives
                        such as the <strong className="text-neon-cyan">"Open API Policy"</strong>, managed by the Ministry
                        of Electronics and Information Technology (MeitY), were architected to dismantle data silos and
                        foster interoperability across disparate systems.
                    </p>
                    <p className="mb-4">
                        However, the current ecosystem remains fragmented. While platforms like <strong>API Setu</strong> and
                        <strong> myScheme</strong> attempt to centralize access, the reality for end-users—specifically
                        students seeking scholarships, entrepreneurs hunting for startup funds, and innovators filing patents—is
                        a landscape of disconnected portals, static PDF notifications, and high-latency information retrieval.
                    </p>
                    <div className="bg-neon-purple/10 border border-neon-purple/30 rounded-lg p-4 my-4">
                        <p className="text-white font-semibold mb-2">Architectural Philosophy: "Resilient Aggregation"</p>
                        <p className="text-sm">
                            Recognizing that official APIs for specific granular data are often restricted or non-existent,
                            the system employs a hybrid ingestion strategy combining official REST endpoints with advanced,
                            ethical web scraping pipelines designed to monitor DOM changes on key government portals.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                        <a href="https://apisetu.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-neon-cyan hover:underline">
                            <ExternalLink size={16} /> API Setu Portal
                        </a>
                        <a href="https://myscheme.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-neon-cyan hover:underline">
                            <ExternalLink size={16} /> myScheme Platform
                        </a>
                        <a href="https://digitalindia.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-neon-cyan hover:underline">
                            <ExternalLink size={16} /> Digital India
                        </a>
                    </div>
                </CollapsibleSection>

                {/* Section 2: Domain-Specific Data Modeling */}
                <CollapsibleSection
                    title="2. Domain-Specific Data Modeling and Acquisition Strategy"
                    icon={<Database className="text-white" size={20} />}
                >
                    <p className="mb-6">
                        To build a chatbot capable of maintaining context-aware history for distinct domains,
                        one must first rigorously map the data topography of each sector.
                    </p>

                    {/* 2.1 NSP */}
                    <h3 className="text-lg font-bold text-neon-cyan mb-3 flex items-center gap-2">
                        <GraduationCap size={20} />
                        2.1 National Scholarship Portal (NSP) and Education Benefits
                    </h3>
                    <p className="mb-4">
                        The National Scholarship Portal (NSP 2.0) functions as the central nervous system for student
                        financial aid in India. While it aims for a "simplified platform," the technical reality for
                        external integrators is complex.
                    </p>
                    <DataTable
                        headers={["Data Cluster", "Key Fields", "Extraction Source"]}
                        rows={[
                            ["Beneficiary Identity", "applicantName, gender, religionId, categoryId, annualFamilyIncome", "User Input (Chatbot Session)"],
                            ["Academic Context", "diseOrAisheCode, courseName, previousPassingYear, attendancePercentage", "User Input / Scraped Institute Lists"],
                            ["Scheme Rules", "scholarshipName, ministryId, applicationDeadline, incomeCeiling, domicileStateId", "Scraped from \"Scheme Information\""],
                            ["Status Updates", "applicationId, disbursementStatus, defectStatus", "Simulated via User Query"],
                        ]}
                    />

                    {/* 2.2 Startup India */}
                    <h3 className="text-lg font-bold text-neon-purple mt-8 mb-3 flex items-center gap-2">
                        <Rocket size={20} />
                        2.2 Startup India: Incentives, Funds, and Regulatory Compliance
                    </h3>
                    <p className="mb-4">
                        The Startup India hub presents a different challenge: it is a dynamic, content-rich portal
                        heavily reliant on JavaScript for rendering notifications and scheme dashboards.
                    </p>
                    <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 my-4">
                        <p className="text-yellow-400 font-semibold mb-2">Challenge</p>
                        <p className="text-sm">
                            Standard HTTP GET requests often fail to retrieve dynamically loaded notifications.
                        </p>
                        <p className="text-green-400 font-semibold mt-3 mb-2">Solution</p>
                        <p className="text-sm">
                            The ingestion pipeline utilizes a headless browser approach (e.g., n8n's integration with
                            Puppeteer) ensuring the DOM is fully hydrated before extraction occurs.
                        </p>
                    </div>
                    <p className="mb-2 font-semibold text-white">Key Entities for Vectorization:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm mb-4">
                        <li>Seed Fund Scheme Guidelines (Eligibility Criteria)</li>
                        <li>Recognition Norms (10 years from incorporation, turnover &lt; ₹100 Cr)</li>
                        <li>Tax Exemption Forms (Form 1 for 80IAC, Form 2 for Section 56)</li>
                    </ul>

                    {/* 2.3 IP India */}
                    <h3 className="text-lg font-bold text-green-400 mt-8 mb-3 flex items-center gap-2">
                        <FileCheck size={20} />
                        2.3 Intellectual Property (IP India): Patents and Designs
                    </h3>
                    <p className="mb-4">
                        The Office of the Controller General of Patents, Designs & Trade Marks (CGPDTM) operates
                        the InPASS (Indian Patent Advanced Search System). This domain requires high precision.
                    </p>
                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 my-4">
                        <p className="text-red-400 font-semibold mb-2">⚠️ Search Limitations</p>
                        <p className="text-sm">
                            InPASS is protected by CAPTCHA. The aggregation platform cannot promise "live patent status"
                            scraping. Instead, the strategy focuses on <strong>Policy and Rules Intelligence</strong>—answering
                            "What are the rules?" rather than "What is the status of Patent X?"
                        </p>
                    </div>

                    {/* 2.4 MSME */}
                    <h3 className="text-lg font-bold text-orange-400 mt-8 mb-3 flex items-center gap-2">
                        <Building2 size={20} />
                        2.4 MSME Benefits and Certification Updates
                    </h3>
                    <p className="mb-4">
                        For the Ministry of Micro, Small & Medium Enterprises (MSME), the data source is primarily
                        the msme.gov.in circulars page.
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-sm">
                        <li><strong>Filtering Logic:</strong> NLP/keyword filtering to exclude administrative noise</li>
                        <li><strong>Certification Data:</strong> Aggregated from Digital India and MeitY portals</li>
                    </ul>
                </CollapsibleSection>

                {/* Section 3: Architectural Blueprint */}
                <CollapsibleSection
                    title="3. Architectural Blueprint: The n8n & PostgreSQL Nexus"
                    icon={<Server className="text-white" size={20} />}
                >
                    <p className="mb-4">
                        The architecture avoids the fragility of reliance on third-party SaaS for core logic,
                        preferring <strong className="text-neon-cyan">n8n</strong> as the orchestration backbone
                        and <strong className="text-neon-purple">PostgreSQL</strong> as the unified state and knowledge store.
                    </p>

                    <div className="bg-neon-cyan/10 border border-neon-cyan/30 rounded-lg p-4 my-4">
                        <p className="text-neon-cyan font-semibold mb-2">The "Just Use Postgres" Philosophy</p>
                        <p className="text-sm">
                            Rather than fragmenting the stack with a separate vector database (like Pinecone or Weaviate)
                            and a separate relational DB, this architecture leverages PostgreSQL for both functions using
                            the <code className="bg-black/30 px-1 rounded">pgvector</code> extension.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <Server className="text-neon-cyan mb-2" size={24} />
                            <h4 className="font-bold text-white mb-2">Vector Store</h4>
                            <p className="text-sm">1536-dimensional vectors (OpenAI) or 768-dimensional (Gemini) for scheme documents</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <Database className="text-neon-purple mb-2" size={24} />
                            <h4 className="font-bold text-white mb-2">Chat Memory</h4>
                            <p className="text-sm">Relational table storing JSON-structured chat histories, keyed by session_id</p>
                        </div>
                    </div>

                    <h3 className="text-lg font-bold text-white mt-6 mb-3">3.2 Database Schema Design</h3>

                    <h4 className="font-semibold text-neon-cyan mb-2">3.2.1 Knowledge Base Schema (document_embeddings)</h4>
                    <CodeBlock language="sql">{`-- Enable the vector extension for semantic search
CREATE EXTENSION IF NOT EXISTS vector;

-- Table for storing government scheme documents
CREATE TABLE document_embeddings (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    metadata JSONB NOT NULL,
    embedding vector(1536),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for high-performance similarity search (IVFFlat)
CREATE INDEX ON document_embeddings 
USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);`}</CodeBlock>

                    <h4 className="font-semibold text-neon-purple mb-2 mt-6">3.2.2 Session Memory Schema (chat_history)</h4>
                    <CodeBlock language="sql">{`CREATE TABLE chat_history (
    id SERIAL PRIMARY KEY,
    session_id TEXT NOT NULL,
    domain_type VARCHAR(50),
    user_message TEXT,
    bot_response TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for rapid retrieval of session history
CREATE INDEX idx_session_domain ON chat_history(session_id, domain_type);`}</CodeBlock>
                </CollapsibleSection>

                {/* Section 4: RAG Pipeline */}
                <CollapsibleSection
                    title="4. Designing the RAG Pipeline for Policy Intelligence"
                    icon={<Brain className="text-white" size={20} />}
                >
                    <p className="mb-4">
                        Retrieval-Augmented Generation (RAG) is the methodology that allows the chatbot to answer
                        questions about current government policies that were not present in the LLM's training data.
                    </p>

                    <h3 className="text-lg font-bold text-neon-cyan mb-3">4.1 The Retrieval Logic (The "Retriever")</h3>
                    <ol className="list-decimal list-inside space-y-2 mb-4">
                        <li><strong>Input Vectorization:</strong> User's query is converted to a vector via Gemini Embeddings</li>
                        <li><strong>Semantic Search:</strong> n8n executes SQL using cosine distance operator</li>
                        <li><strong>Metadata Filtering:</strong> Query filtered by domain to prevent cross-contamination</li>
                    </ol>

                    <CodeBlock language="sql">{`SELECT content, metadata
FROM document_embeddings
WHERE metadata->>'domain' = 'patent'
ORDER BY embedding <=> $1
LIMIT 4;`}</CodeBlock>

                    <h3 className="text-lg font-bold text-neon-purple mt-6 mb-3">4.2 The Contextual Generation (The "Generator")</h3>
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4 my-4">
                        <p className="font-semibold text-white mb-2">System Prompt Engineering Constraints:</p>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                            <li>Answer ONLY using the provided Context</li>
                            <li>If the context mentions a specific form, explicitly mention it</li>
                            <li>Always cite the Source URL provided in the metadata</li>
                        </ul>
                    </div>

                    <h3 className="text-lg font-bold text-green-400 mt-6 mb-3">4.3 Routing and Domain Specificity</h3>
                    <p className="mb-2">
                        The system uses a Router Node or Switch Node in n8n immediately after the Webhook trigger:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        <li><strong>Case patent:</strong> Route to Patent Knowledge Base</li>
                        <li><strong>Case scholarship:</strong> Route to Education Knowledge Base</li>
                        <li><strong>Case startup:</strong> Route to Startup India Knowledge Base</li>
                    </ul>
                </CollapsibleSection>

                {/* Section 5: Implementation Workflows */}
                <CollapsibleSection
                    title="5. Implementation: Ingestion Workflows"
                    icon={<Workflow className="text-white" size={20} />}
                >
                    <h3 className="text-lg font-bold text-neon-cyan mb-3">5.1 The "Universal Scraper" Workflow</h3>
                    <p className="mb-4">Weekly scheduled workflow to update the Knowledge Base:</p>

                    <div className="space-y-4">
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <h4 className="font-bold text-white mb-2">HTTP Request Node</h4>
                            <ul className="list-disc list-inside text-sm space-y-1">
                                <li>Target URLs: scholarships.gov.in, startupindia.gov.in</li>
                                <li>Realistic User-Agent headers to bypass bot protection</li>
                                <li>Proxy integration for heavy scraping (ScrapeOps)</li>
                            </ul>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <h4 className="font-bold text-white mb-2">HTML Extract Node</h4>
                            <ul className="list-disc list-inside text-sm space-y-1">
                                <li>Scholarships: Target <code className="bg-black/30 px-1 rounded">div.scheme-card</code></li>
                                <li>Startup Notifications: Target <code className="bg-black/30 px-1 rounded">div.notification-row</code></li>
                            </ul>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <h4 className="font-bold text-white mb-2">Text Splitter (Code Node)</h4>
                            <p className="text-sm">Split extracted text into ~500-1000 token chunks for precise vector search</p>
                        </div>
                    </div>

                    <h3 className="text-lg font-bold text-neon-purple mt-8 mb-3">5.2 Real-Time Event Processing</h3>
                    <p className="mb-2">For the "Real-time sections" requirement:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        <li><strong>Source:</strong> Press Information Bureau (PIB) RSS feeds</li>
                        <li><strong>Workflow:</strong> RSS Read → Filter (Keyword match) → Postgres Insert</li>
                        <li><strong>Delivery:</strong> Website polls <code className="bg-black/30 px-1 rounded">live_updates</code> table for News Ticker</li>
                    </ul>
                </CollapsibleSection>

                {/* Section 6: Frontend Integration */}
                <CollapsibleSection
                    title="6. Frontend Integration and Operational Logic"
                    icon={<Globe className="text-white" size={20} />}
                >
                    <h3 className="text-lg font-bold text-neon-cyan mb-3">6.1 The Chat Interface Widget</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <h4 className="font-bold text-white mb-2">State Management</h4>
                            <ul className="list-disc list-inside text-sm space-y-1">
                                <li><strong>sessionId:</strong> Generated via crypto.randomUUID()</li>
                                <li><strong>domain:</strong> Determined by current page</li>
                            </ul>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <h4 className="font-bold text-white mb-2">API Interaction</h4>
                            <p className="text-sm"><strong>Endpoint:</strong> POST https://n8n.local/webhook/chat</p>
                        </div>
                    </div>

                    <CodeBlock language="json">{`{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "domain": "startup",
  "message": "Is the Seed Fund available for fintech?"
}`}</CodeBlock>

                    <h3 className="text-lg font-bold text-red-400 mt-6 mb-3">6.2 Security and Rate Limiting</h3>
                    <ul className="list-disc list-inside space-y-2 text-sm">
                        <li><strong>DDoS Protection:</strong> Rate-limiting middleware (Nginx/Traefik) in front of n8n</li>
                        <li><strong>Input Sanitization:</strong> Parameterized queries ($1, $2) to prevent SQL Injection</li>
                    </ul>
                </CollapsibleSection>

                {/* Section 7: n8n Workflow JSON */}
                <CollapsibleSection
                    title="7. Comprehensive Implementation: The n8n Workflow (JSON)"
                    icon={<FileCode className="text-white" size={20} />}
                >
                    <p className="mb-4">
                        Below is the complete, functional JSON structure for the RAG Chatbot Workflow.
                        The workflow can be found in the <code className="bg-black/30 px-1 rounded">rag-chatbot-workflow.json</code> file.
                    </p>

                    <div className="bg-neon-cyan/10 border border-neon-cyan/30 rounded-lg p-4 my-4">
                        <p className="text-neon-cyan font-semibold mb-2">Prerequisites for this Workflow:</p>
                        <ul className="list-disc list-inside text-sm space-y-1">
                            <li>Google Gemini (PaLM) credentials configured in n8n</li>
                            <li>Postgres credentials configured in n8n</li>
                            <li>Tables chat_history and document_embeddings must exist</li>
                        </ul>
                    </div>

                    <h4 className="font-semibold text-white mb-2">Workflow Nodes:</h4>
                    <ol className="list-decimal list-inside space-y-2 text-sm mb-4">
                        <li><strong>Chat Webhook:</strong> Receives sessionId, domain, and user message</li>
                        <li><strong>Get Chat History:</strong> Retrieves last 5 messages for context</li>
                        <li><strong>Embed User Query:</strong> Converts query to vector via Gemini</li>
                        <li><strong>Vector Search:</strong> Finds 4 most relevant document chunks</li>
                        <li><strong>Generate Response:</strong> Gemini Pro synthesizes the answer</li>
                        <li><strong>Save Memory:</strong> Stores conversation in chat_history</li>
                        <li><strong>Respond to Webhook:</strong> Returns response with source citations</li>
                    </ol>

                    <div className="flex gap-4 mt-6">
                        <Link
                            href="/government-benefits/rag-chatbot-workflow.json"
                            target="_blank"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-neon-cyan/20 border border-neon-cyan/50 rounded-lg text-neon-cyan hover:bg-neon-cyan/30 transition-colors"
                        >
                            <FileCode size={16} />
                            View Workflow JSON
                        </Link>
                    </div>
                </CollapsibleSection>

                {/* Section 8: Operational Resilience */}
                <CollapsibleSection
                    title="8. Operational Resilience and Future Outlook"
                    icon={<Shield className="text-white" size={20} />}
                >
                    <p className="mb-4">
                        The deployment of this architecture creates a self-sustaining intelligence ecosystem.
                        However, government portals are not static; they undergo redesigns and URL structure changes.
                    </p>

                    <h3 className="text-lg font-bold text-neon-cyan mb-3">Maintenance Strategy</h3>
                    <div className="space-y-4">
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <h4 className="font-bold text-white mb-2">Selector Watch</h4>
                            <p className="text-sm">
                                Scraping workflows include error handling (Error Trigger node). If a scraper fails
                                to find expected CSS selectors (indicating a site redesign), it alerts the administrator
                                via Slack or Email.
                            </p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <h4 className="font-bold text-white mb-2">Model Upgrades</h4>
                            <p className="text-sm">
                                The pgvector store is model-dependent. Switching embedding models requires
                                re-indexing the entire document_embeddings table.
                            </p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                            <h4 className="font-bold text-white mb-2">Scalability</h4>
                            <p className="text-sm">
                                As the database grows, the ivfflat index ensures sub-millisecond similarity searches,
                                even with millions of document chunks.
                            </p>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 border border-white/10 rounded-lg p-6 mt-6 text-center">
                        <p className="text-lg font-semibold text-white mb-2">
                            A High-Performance, AI-Driven Gateway to Government Services
                        </p>
                        <p className="text-sm text-gray-400">
                            Fulfilling the vision of a "perfect plan" for digital citizen engagement
                        </p>
                    </div>
                </CollapsibleSection>

                {/* Footer References */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-12 p-6 bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl"
                >
                    <h3 className="text-lg font-bold text-white mb-4">Key Reference Links</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        <a href="https://apisetu.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-neon-cyan transition-colors">
                            <ExternalLink size={14} /> API Setu Portal
                        </a>
                        <a href="https://scholarships.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-neon-cyan transition-colors">
                            <ExternalLink size={14} /> National Scholarship Portal
                        </a>
                        <a href="https://startupindia.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-neon-cyan transition-colors">
                            <ExternalLink size={14} /> Startup India
                        </a>
                        <a href="https://ipindia.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-neon-cyan transition-colors">
                            <ExternalLink size={14} /> IP India
                        </a>
                        <a href="https://msme.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-neon-cyan transition-colors">
                            <ExternalLink size={14} /> MSME Portal
                        </a>
                        <a href="https://pib.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-neon-cyan transition-colors">
                            <ExternalLink size={14} /> Press Information Bureau
                        </a>
                    </div>
                </motion.div>
            </div>

            {/* Domain Chatbot Modal */}
            {selectedDomain && (
                <DomainChatbotModal
                    isOpen={isChatOpen}
                    onClose={() => setIsChatOpen(false)}
                    domain={selectedDomain}
                />
            )}
        </div>
    );
}
