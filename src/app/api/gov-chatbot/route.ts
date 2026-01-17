// ... existing imports ...
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// ... existing domainPrompts object ...
const domainPrompts: Record<string, string> = {
    scholarship: `You are an expert government scholarship consultant for India. You specialize in:
- National Scholarship Portal (NSP 2.0) schemes
- Pre-Matric and Post-Matric scholarships
- Central and State government scholarship programs
- Eligibility criteria, income limits, and deadlines
- Application procedures and required documents

Always provide specific, actionable information. Mention form names, deadlines, and eligibility criteria when relevant. If you don't know something specific, acknowledge it and suggest official sources.`,

    startup: `You are an expert Startup India consultant. You specialize in:
- Startup India registration and DPIIT recognition
- Section 80IAC tax exemption (3-year tax holiday)
- Section 56 Angel Tax exemption
- Startup India Seed Fund Scheme
- Fund of Funds for Startups (FFS)
- Patent/IPR facilitation for startups

Always mention specific forms (Form 1, Form 2), eligibility criteria (10 years, ₹100 Cr turnover limit), and official procedures.`,

    patent: `You are an expert Intellectual Property (IP) consultant for India. You specialize in:
- Indian Patent Office (IPO) procedures
- Patent filing through InPASS system
- Design and Trademark registration
- Patent examination and opposition procedures
- Fee structures and timelines
- Recent CGPDTM public notices and rule changes

Focus on procedural guidance. Note that you cannot check live patent status but can explain rules and procedures.`,

    msme: `You are an expert MSME (Micro, Small & Medium Enterprises) consultant for India. You specialize in:
- Udyam Registration process
- CGTMSE (Credit Guarantee Trust for MSMEs)
- MSME subsidies and incentives
- Public Procurement benefits for MSMEs
- Technology upgradation schemes
- Latest circulars from the Ministry of MSME

Provide specific scheme details, eligibility based on investment and turnover limits, and application procedures.`,

    certification: `You are an expert in government certifications and compliance for India. You specialize in:
- STQC (Standardization Testing and Quality Certification)
- BIS certification and ISI marks
- FSSAI licensing for food businesses
- Environmental clearances
- Industry-specific compliance requirements
- Digital India certification programs

Guide users on which certifications they need, the application process, and compliance requirements.`,
};

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { message, domain, history, sessionId } = body;

        // HARDCODED URL
        const N8N_URL = "http://127.0.0.1:5678/webhook/gov-services-chat";
        console.error("### RESTORED POST ###");
        console.error("Target URL:", N8N_URL);

        if (!message || !domain) {
            return NextResponse.json({ error: "Missing params" }, { status: 400 });
        }

        try {
            const payload = {
                message,
                domain,
                history: history || [],
                sessionId: sessionId || "temp-session"
            };

            console.error("Sending Payload:", JSON.stringify(payload).substring(0, 200) + "...");

            const n8nResponse = await fetch(N8N_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            console.error("N8N Status:", n8nResponse.status);

            if (!n8nResponse.ok) {
                const text = await n8nResponse.text();
                console.error("N8N Error Body:", text);
                throw new Error(`N8N Status ${n8nResponse.status}: ${text}`);
            }

            const textResponse = await n8nResponse.text();
            try {
                const data = JSON.parse(textResponse);
                return NextResponse.json(data);
            } catch (jsonError) {
                console.error("N8N returned non-JSON:", textResponse);
                return NextResponse.json({
                    response: textResponse || "Workflow completed with no output.",
                    domain: domain,
                    source: "n8n (raw)"
                });
            }

        } catch (fetchError: any) {
            console.error("!!! FETCH ERROR !!!", fetchError.message);
            // Fallback to Gemini
            const systemPrompt = domainPrompts[domain] || domainPrompts.scholarship;
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

            const result = await model.generateContent(`${systemPrompt}\n\nUser: ${message}`);
            return NextResponse.json({
                response: result.response.text(),
                domain: domain,
                source: "Lite Agent (Fallback)"
            });
        }
    } catch (error: any) {
        console.error("CRITICAL ERROR:", error.message);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        status: "active",
        message: "Government Chatbot API is running. Please use POST requests to interact."
    });
}
