"use server";

import { Octokit } from "@octokit/rest";

// Utility action to commit and push a file directly to a GitHub repository using Octokit
export async function commitAndPushFile(
    token: string,
    owner: string,
    repo: string,
    path: string,
    content: string,
    message: string,
    branch: string = "main"
) {
    try {
        const octokit = new Octokit({ auth: token });

        // 1. Get current file sha (if it exists) to allow updating
        let sha: string | undefined;
        try {
            const response = await octokit.repos.getContent({
                owner,
                repo,
                path,
                ref: branch,
            });

            // Handle the case where the path is a file (not a directory)
            if (!Array.isArray(response.data) && response.data.type === "file") {
                sha = response.data.sha;
            }
        } catch (error: any) {
            // If the error is 404, it means the file doesn't exist yet, which is fine (we will create it).
            if (error.status !== 404) {
                throw new Error(`Failed to check existing file: ${error.message}`);
            }
        }

        // 2. Create or Update file
        const response = await octokit.repos.createOrUpdateFileContents({
            owner,
            repo,
            path,
            message,
            content: Buffer.from(content).toString('base64'),
            sha, // Provide SHA if updating, omit if creating
            branch,
        });

        return {
            success: true,
            commitId: response.data.commit.sha,
            url: response.data.commit.html_url,
        };
    } catch (error: any) {
        console.error("GitHub Commit Error:", error);
        return {
            success: false,
            error: error.message || "Failed to commit to GitHub",
        };
    }
}

export async function getRepoFiles(token: string, owner: string, repo: string, branch: string = "main") {
    try {
        const octokit = new Octokit({ auth: token });
        const { data } = await octokit.repos.getContent({
            owner,
            repo,
            ref: branch,
            path: "" // root
        });

        if (Array.isArray(data)) {
            // Filter for markdown, text or latex files for now
            return {
                success: true,
                files: data
                    .filter(f => f.type === "file" && (f.name.endsWith(".md") || f.name.endsWith(".txt") || f.name.endsWith(".tex")))
                    .map(f => f.name)
            };
        }
        return { success: true, files: [] };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function getFileContent(token: string, owner: string, repo: string, path: string) {
    try {
        const octokit = new Octokit({ auth: token });
        const { data }: any = await octokit.repos.getContent({ owner, repo, path });
        return {
            success: true,
            content: Buffer.from(data.content, 'base64').toString('utf-8')
        };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function setupExportWorkflow(token: string, owner: string, repo: string) {
    const workflowLines = [
        "name: Pandoc Export",
        "on:",
        "  workflow_dispatch:",
        "    inputs:",
        "      filename:",
        "        description: 'The markdown file to convert'",
        "        required: true",
        "        default: 'draft.md'",
        "      template:",
        "        description: 'The template to use (ieee, acm, neurips, springer)'",
        "        required: true",
        "        default: 'ieee'",
        "",
        "jobs:",
        "  convert:",
        "    runs-on: ubuntu-latest",
        "    permissions:",
        "      contents: write",
        "    steps:",
        "      - name: Checkout",
        "        uses: actions/checkout@v4",
        "        with:",
        "          fetch-depth: 0",
        "      ",
        "      - name: Generate PDF",
        "        run: |",
        "          # Determine document class and variables based on template",
        "          case \"${{ github.event.inputs.template }}\" in",
        "            ieee)",
        "              ARGS=\"-V documentclass=IEEEtran -V classoption=conference\"",
        "              ;;",
        "            acm)",
        "              ARGS=\"-V documentclass=acmart\"",
        "              ;;",
        "            neurips)",
        "              ARGS=\"-V documentclass=article -V geometry=margin=1in\"",
        "              ;;",
        "            springer)",
        "              ARGS=\"-V documentclass=llncs\"",
        "              ;;",
        "            *)",
        "              ARGS=\"\"",
        "              ;;",
        "          esac",
        "",
        "          # Alignment pre-processing (using | as delimiter for sed to avoid clash with /)",
        "          sed -i 's|<center>|\\\\begin{center}|g' \"${{ github.event.inputs.filename }}\"",
        "          sed -i 's|</center>|\\\\end{center}|g' \"${{ github.event.inputs.filename }}\"",
        "          sed -i 's|<div align=\"right\">|\\\\begin{flushright}|g' \"${{ github.event.inputs.filename }}\"",
        "          sed -i 's|</div>|\\\\end{flushright}|g' \"${{ github.event.inputs.filename }}\"",
        "",
        "          # Run pandoc via Docker for speed and LaTeX support",
        "          docker run --rm -v $(pwd):/data pandoc/latex:latest \"/data/${{ github.event.inputs.filename }}\" -o \"/data/output.pdf\" $ARGS --pdf-engine=pdflatex",
        "",
        "      - name: Commit and Push PDF",
        "        run: |",
        "          git config --global user.name \"GitWrite AI\"",
        "          git config --global user.email \"actions@github.com\"",
        "          TARGET_NAME=\"${{ github.event.inputs.filename }}\"",
        "          TARGET_NAME=\"${TARGET_NAME%.*}.pdf\"",
        "          mv output.pdf \"$TARGET_NAME\"",
        "          git add \"$TARGET_NAME\"",
        "          git commit -m \"Generated PDF: $TARGET_NAME [skip ci]\" || echo \"No changes to commit\"",
        "          git push"
    ];

    const workflowContent = workflowLines.join('\n');

    try {
        const octokit = new Octokit({ auth: token });
        const { data: repoData } = await octokit.repos.get({ owner, repo });
        const defaultBranch = repoData.default_branch;

        let sha: string | undefined;
        try {
            const { data: fileData }: any = await octokit.repos.getContent({
                owner,
                repo,
                path: ".github/workflows/pandoc-export.yml",
                ref: defaultBranch
            });
            sha = fileData.sha;
        } catch (e) { }

        await octokit.repos.createOrUpdateFileContents({
            owner,
            repo,
            path: ".github/workflows/pandoc-export.yml",
            message: "Setup GitWrite PDF Export Workflow",
            content: Buffer.from(workflowContent).toString('base64'),
            branch: defaultBranch,
            sha
        });
        return { success: true };
    } catch (e: any) {
        console.error("Workflow Setup Error:", e);
        return { success: false, error: e.message };
    }
}
