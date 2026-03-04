"use server";

import { Octokit } from "@octokit/rest";

export async function getFileHistory(
    token: string,
    owner: string,
    repo: string,
    path: string
) {
    try {
        const octokit = new Octokit({ auth: token });

        // Fetch the commit history for a specific file
        const response = await octokit.repos.listCommits({
            owner,
            repo,
            path,
            per_page: 20, // Fetch top 20 latest edits
        });

        const commits = response.data.map((commit: any) => ({
            sha: commit.sha,
            message: commit.commit.message,
            date: commit.commit.author.date,
            url: commit.html_url,
        }));

        return {
            success: true,
            commits,
        };
    } catch (error: any) {
        if (error.status === 404 || error.status === 409) {
            // 404 = File not found yet. 409 = Git Repository is empty
            return { success: true, commits: [] };
        }
        console.error("History Fetch Error:", error);
        return {
            success: false,
            error: error.message || "Failed to fetch version history",
            commits: []
        };
    }
}

export async function getFileAtCommit(
    token: string,
    owner: string,
    repo: string,
    path: string,
    ref: string
) {
    try {
        const octokit = new Octokit({ auth: token });

        const response = await octokit.repos.getContent({
            owner,
            repo,
            path,
            ref, // Get the file as it looked AT this commit sha
        });

        // @ts-ignore
        if (response.data.type === "file") {
            // @ts-ignore
            return { success: true, content: Buffer.from(response.data.content, 'base64').toString('utf-8') }
        }
        return { success: false, error: "Not a file" };

    } catch (e: any) {
        return { success: false, error: e.message }
    }
}
