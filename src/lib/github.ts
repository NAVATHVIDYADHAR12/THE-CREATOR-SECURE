import { Octokit } from "@octokit/rest";

export class GithubService {
    private octokit: Octokit | null = null;
    private token: string | null = null;

    constructor(token?: string) {
        if (token) {
            this.setToken(token);
        }
    }

    setToken(token: string) {
        this.token = token;
        this.octokit = new Octokit({ auth: token });
    }

    async getUser() {
        if (!this.octokit) throw new Error("Not authenticated");
        const response = await this.octokit.users.getAuthenticated();
        const scopes = response.headers["x-oauth-scopes"] || "";
        return { ...response.data, scopes };
    }

    async createRepo(name: string, description: string = "Created by AI Agent", isPrivate: boolean = false) {
        if (!this.octokit) throw new Error("Not authenticated");

        // Check if repo exists
        try {
            const user = await this.getUser();
            await this.octokit.repos.get({ owner: user.login, repo: name });
            throw new Error(`Repository ${name} already exists!`);
        } catch (e: any) {
            if (e.message.includes("already exists")) throw e;
            // Repo doesn't exist, proceed
        }

        const { data } = await this.octokit.repos.createForAuthenticatedUser({
            name,
            description,
            private: isPrivate,
            auto_init: true, // Initialize with README to allow immediate pushes
        });
        return data;
    }

    async getRepoContents(owner: string, repo: string, path: string = "") {
        if (!this.octokit) throw new Error("Not authenticated");
        try {
            const { data } = await this.octokit.repos.getContent({
                owner,
                repo,
                path,
            });
            return data;
        } catch (error) {
            console.error("Error fetching contents:", error);
            throw error;
        }
    }

    // Simplistic push: Loops through files and creates/updates them.
    // In a production app, use the Git Data API (Trees/Commits) for atomic commits.
    async pushFiles(owner: string, repo: string, files: Array<{ path: string, content: string | ArrayBuffer }>, message: string = "AI Agent Push") {
        if (!this.octokit) throw new Error("Not authenticated");

        const results = [];

        for (const file of files) {
            try {
                // Convert content to Base64
                let contentBase64 = "";
                if (typeof file.content === 'string') {
                    contentBase64 = Buffer.from(file.content).toString('base64');
                } else {
                    contentBase64 = Buffer.from(file.content).toString('base64');
                }

                // Check if file exists to get SHA
                let sha: string | undefined;
                try {
                    const { data: existingFile } = await this.octokit.repos.getContent({
                        owner,
                        repo,
                        path: file.path,
                    }) as any;
                    if (existingFile && existingFile.sha) {
                        sha = existingFile.sha;
                    }
                } catch (e) {
                    // File doesn't exist, ignore
                }

                await this.octokit.repos.createOrUpdateFileContents({
                    owner,
                    repo,
                    path: file.path,
                    message: `${message} - ${file.path}`,
                    content: contentBase64,
                    sha, // Include SHA if updating
                });
                results.push({ path: file.path, status: 'success' });
            } catch (error: any) {
                console.error(`Failed to push ${file.path}:`, error);
                results.push({ path: file.path, status: 'error', error: error.message });
            }
        }
        return results;
    }
}
