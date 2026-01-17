"use client";
// Force rebuild


import React, { useState, use, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import SecureDashboard from "@/components/secure-connect/SecureDashboard";
import WatermarkStudio from "@/components/secure-connect/WatermarkStudio";
import SecureViewer from "@/components/secure-connect/SecureViewer";
import DRMSettings from "@/components/secure-connect/DRMSettings";
import AIAgentPanel from "@/components/secure-connect/AIAgentPanel";
import AgencyAnalytics from "@/components/secure-connect/AgencyAnalytics";
import FileHistoryPanel from "@/components/secure-connect/FileHistoryPanel";

export default function AgencyConnectPage({ params }: { params: { id: string } }) {
    // Params is an object in Next.js 14, no need to unwrap
    const { id } = params;
    const searchParams = useSearchParams();

    const [activeTab, setActiveTab] = useState<'studio' | 'viewer' | 'settings' | 'analytics' | 'files'>('viewer');
    const [isClientMode, setIsClientMode] = useState(false);

    useEffect(() => {
        const viewMode = searchParams?.get('view');
        if (viewMode === 'client') {
            setIsClientMode(true);
            setActiveTab('viewer');
        }
    }, [searchParams]);

    // If in Client Mode, force viewer tab
    const handleModeToggle = () => {
        setIsClientMode(!isClientMode);
        if (!isClientMode) {
            setActiveTab('viewer'); // Switch to viewer when entering client mode
        } else {
            setActiveTab('studio'); // Switch back to studio when entering agency mode
        }
    };

    return (
        <SecureDashboard
            agencyId={id}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            isClientMode={isClientMode}
            onToggleMode={handleModeToggle}
        >
            <div className="flex h-full gap-6">
                <div className="flex-1 h-full min-h-0">
                    {activeTab === 'studio' && <WatermarkStudio />}
                    {activeTab === 'viewer' && <SecureViewer />}
                    {activeTab === 'files' && <FileHistoryPanel />}
                    {activeTab === 'settings' && <DRMSettings />}
                    {activeTab === 'analytics' && <AgencyAnalytics />}
                </div>

                {/* AI Panel is now integrated into ClientDashboard or Agency Sidebar via SecureDashboard */}
                {/* Only showing explicit separate panel if strictly needed, but design has shifted */}
            </div>
        </SecureDashboard>
    );
}
