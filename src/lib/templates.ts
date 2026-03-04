export type TemplateId = 'ieee' | 'acm' | 'neurips' | 'springer';

export interface TemplateInfo {
  id: TemplateId;
  label: string;
  pandocArg: string;   // passed as --template= to pandoc
  description: string;
  emoji: string;
}

export const TEMPLATES: TemplateInfo[] = [
  { id: 'ieee', label: 'IEEE', pandocArg: 'ieee', emoji: '🔷', description: 'IEEE conference / journal (double-column)' },
  { id: 'acm', label: 'ACM', pandocArg: 'acm', emoji: '🟥', description: 'ACM SIGCH / proceedings' },
  { id: 'neurips', label: 'NeurIPS', pandocArg: 'neurips', emoji: '🟣', description: 'NeurIPS workshop & main track' },
  { id: 'springer', label: 'Springer', pandocArg: 'springer', emoji: '🔶', description: 'Springer LNCS format' },
];

export const AcademicTemplates: Record<TemplateId, string> = {
  ieee: `---
title: Your IEEE Paper Title
author:
  - name: Author One
    affiliation: University of Example
  - name: Author Two
    affiliation: Institute of Technology
abstract: |
  This document provides a template for an IEEE conference or journal paper.
  Replace this text with your abstract content.
format: ieee
---

# Introduction
According to IEEE formatting, citations should be numbered [@ref1].

# Background and Related Work
Discuss related literature here.

# Methodology
Describe your approach and system architecture.

## System Design
Use LaTeX math for formulas:
$$
E = mc^2
$$

Or inline: $x = y + z$.

# Results
Present your experimental findings.

# Conclusion
Summarize your contributions.

# References
`,

  acm: `---
title: Your ACM Proceeding Title
author:
  - name: Author Name
    email: author@acm.org
    affiliation: Research University
abstract: |
  An abstract for ACM format exploring key contributions.
format: acm
keywords: [machine learning, systems, HCI]
---

# Introduction
ACM uses alphabetic citations [@author2024].

# Related Work
Situate your work within existing literature.

# Approach
Describe your methodology with equations as needed:
$$
\\mathcal{L} = \\sum_{i=1}^{n} \\ell(y_i, \\hat{y}_i)
$$

# Evaluation
Report metrics in tables.

# Conclusion
Summarize and discuss future work.

# References
`,

  neurips: `---
title: Your NeurIPS Submission
author: Anonymous (for review)
abstract: |
  NeurIPS abstract: max 250 words. Clearly state the problem,
  your approach, and key results.
format: neurips
---

# Introduction
Motivate the problem clearly.

# Related Work
Cite relevant prior work [@prior2023].

# Method
Describe your model in detail.

## Background
Set up notation here: let $f: \\mathcal{X} \\to \\mathcal{Y}$.

## Proposed Approach
$$
p(y|x) = \\text{softmax}(Wx + b)
$$

# Experiments

## Datasets
Describe datasets used.

## Results
Report benchmark comparisons.

# Conclusion
State limitations and future directions.

# References
`,

  springer: `---
title: Your Springer LNCS Paper
author:
  - name: First Author
    institute: University One
  - name: Second Author
    institute: Institute Two
abstract: |
  Springer LNCS abstract (max 150 words).
format: springer
---

# Introduction
State the problem and your contribution.

# Related Work
Survey the relevant prior art.

# Methodology

## Formal Model
Define your formal model:
$$
f(x) = \\int_0^\\infty g(t)\\, dt
$$

# Implementation
Describe the implementation.

# Evaluation
Present results and analysis.

# Conclusion
Summarize findings and future work.

# References
`,
};
