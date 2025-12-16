export interface Certificate {
    id: string;
    title: string;
    issuer: string;
    date: string;
    fileUrl?: string; // For the uploaded file
    description?: string;
    // Social Stats
    likes?: number;
    comments?: number;
    isLiked?: boolean;
    commentsList?: { user: string; text: string; date: string }[];
}

export interface Badge {
    id: string;
    name: string;
    imageUrl: string;
    date: string;
    description?: string;
}

export interface User {
    _id: string;
    name: string;
    email: string;
    password?: string;
    role: string;
    createdAt?: string;
    certificates?: Certificate[];
}
