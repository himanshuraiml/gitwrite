"use server";

import { Octokit } from "@octokit/rest";
import type { TemplateId } from "@/lib/templates";

export async function triggerPdfExport(
    token: string,
    owner: string,
    repo: string,
    filename: string,
    template: TemplateId = 'ieee'
) {
    try {
        const octokit = new Octokit({ auth: token });

        // 1. Get default branch
        const { data: repoData } = await octokit.repos.get({ owner, repo });
        const defaultBranch = repoData.default_branch;

        // 2. Find the workflow by name to avoid path/id issues
        const { data: workflows } = await octokit.actions.listRepoWorkflows({ owner, repo });
        const targetWorkflow = workflows.workflows.find(w => w.name === 'Pandoc Export');

        if (!targetWorkflow) {
            return {
                success: false,
                error: "Not Found - The 'Pandoc Export' workflow was not found in this repository. Use 'Setup Workflow' first."
            };
        }

        // 3. Trigger using the specific ID found
        await octokit.actions.createWorkflowDispatch({
            owner,
            repo,
            workflow_id: targetWorkflow.id,
            ref: defaultBranch,
            inputs: {
                filename,
                template,
            }
        });

        return {
            success: true,
            message: `PDF generation triggered! You can track progress in your repo's 'Actions' tab.`,
        };
    } catch (error: any) {
        console.error("Workflow Trigger Error Details:", error);
        return {
            success: false,
            error: error.message || "Failed to trigger Pandoc Generation",
        };
    }
}
