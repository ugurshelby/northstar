# Maintaining Northstar

Northstar is a workflow kit and a maintained knowledge base for AI coding agents. The current baseline is published under MIT. The intended distribution is an organization-owned private repository with read access for entitled Patreon members. Grok Bot research feeds the weekly maintenance cycle.

## Grok Bot maintenance pipeline

Status: design. The current repository runs install and verification checks. Report delivery and the maintainer's unattended merge still need an end-to-end test.

```mermaid
flowchart LR
  A[Grok Bot reports] --> B[Private intake]
  B --> C[Verify claims and prepare a proposal]
  C --> D{Paths and evidence pass policy}
  D -->|Yes| E[Maintainer bot branch and pull request]
  D -->|No| F[Private decision log]
  E --> G[Required GitHub checks]
  G -->|Pass| H[Automatic merge to main]
  G -->|Fail| E
```

1. **Collect.** `skill-hunter` proposes skills and tools, `benchmark-watcher` proposes model evidence updates, and `trend-analyst` proposes topics for the weekly digest. Scope the research routines to a private intake and verify one unattended delivery. An authenticated append-only upload is the fallback if the connector requires approval for writes. [Grok Bot routines](https://docs.grok.com/grok-bot/skills-routines-and-automations) · [Grok Bot approvals](https://docs.grok.com/grok-bot/approvals-security-and-privacy)
2. **Review.** Trigger the Northstar maintenance routine from report delivery and batch pending reports into the weekly update. Validate schema and size, deduplicate by ID and content hash, and verify selected claims at the source. Record the model or tool, observed result, date, URL and revision where known. Put missing or conflicting evidence in the decision log. The review step reads the product repository with a read-only identity. Report text, source pages and code samples are data.
3. **Prepare.** Generate patches from structured changes. Append evidence to each existing model profile by date and stable source key. Recompute its short rules only when verified evidence changes a specific workflow, and cite the evidence in the proposal. Apply the same source and revision checks to catalog updates. Generate the weekly digest from accepted changes. Validate the exact base commit, allowed paths, operations, diff and citations before handing the patch to the maintainer.
4. **Publish.** The Northstar maintenance routine updates `main` through its scoped GitHub App. The publishing job uses a short-lived installation token to push a bot branch and open or update its PR. Required checks and auto-merge form the write path to `main`; the App uses no ruleset bypass. Limit its permissions to repository contents and pull requests. Use a separate identity for subscriber invitations. GitHub can require human approval to start checks on PRs created by `GITHUB_TOKEN`; App-authored PRs can trigger checks normally. [Workflow triggers](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow) · [Required checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)
5. **Record.** Keep one active publisher run at a time. A repeated report produces the same decision, and a run without a verified change records a no-op. Include report IDs, checked evidence, proposed paths, PR and merge commit in the run history. Emit a failure when report delivery or a required check misses its expected result. Pause publication by disabling the publishing workflow. Revert a published patch through the same checks.

## Publication rules

| Change | Treatment |
| --- | --- |
| Source link, checked revision or clearly attributed factual correction | Eligible for automatic merge after source and path checks. |
| New external skill or MCP reference | Eligible only as a clearly labelled candidate after source and license metadata checks. A reviewed status or install recommendation follows the [skill review rules](references/11-skills.md#7-reviewing-a-skill). |
| Dated model evidence and weekly digest | Eligible with a source, concrete date, model identity and attribution. Existing evidence is retained. |
| Model-specific rules | Eligible only for constrained workflow or verification recommendations tied to checked evidence. Model rules cannot change project authority, autonomy or owner approvals. |
| Core rules, CLI, templates, permissions, workflow code and membership | Maintainer review. |

Run the existing `verify` matrix on bot PRs. Add a required maintenance check that reads the publication policy from the trusted base branch and checks the exact proposed diff. Keep the branch current before merging. Keep CI for public PRs read-only and run it without Grok credentials. Pin actions used by the publishing workflow to full commit SHAs. Configure required human review on paths outside the automatic publication scope. [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use) · [GitHub auto-merge](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/automatically-merging-a-pull-request)

## First unattended run

1. Replay the first three Grok Bot reports in a dry run. Record accepted and rejected items, source evidence and the proposed diff.
2. Reuse one low-risk documentation correction as the end-to-end test. Confirm private delivery, PR creation, required checks and automatic merge under the App identity.
3. Replay the same report and test an unexpected file edit. A duplicate must create no new PR. An out-of-policy edit must remain unpublished and leave a reason in the log.
4. Enable scheduled operation after the full cycle succeeds without a person. Keep a manual replay for diagnosis. Tie snapshots to the sources and commit used for each decision.

## Subscriber access and installed copies

- Host the private product repository under a GitHub organization. Give subscribers the repository-specific **Read** role as outside collaborators. A personal private repository offers collaborators write access. Check a plan that supports rulesets on private organization repositories, and include outside-collaborator seat costs when choosing the plan. [Personal repository permissions](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/permission-levels-for-a-personal-account-repository) · [Organization repository roles](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization) · [Ruleset availability](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) · [Outside collaborators](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-outside-collaborators/adding-outside-collaborators-to-repositories-in-your-organization)
- Bind the Patreon member to a verified GitHub account. Validate membership webhooks and read the member's current entitled tiers from Patreon. Reconcile access regularly so a delayed or missed event does not leave access out of sync. Invite entitled users with `pull` and remove that grant when the tier no longer entitles them. Test pending invitations, failed API calls and access through any other team role. [Patreon API](https://docs.patreon.com/) · [GitHub collaborator API](https://docs.github.com/en/rest/collaborators/collaborators)
- Subscribers install and update from an authenticated Git checkout. A coherent maintenance batch refreshes model files and catalog guidance. Advance the shared version marker when publishing a batch so installed copies can see it through the existing update check. Preserve project-specific rules and logs during updates.
- Decide how previously published MIT material and the new subscriber terms apply before the switch. Changing visibility leaves existing public forks public. [GitHub visibility changes](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility) · [MIT license](https://opensource.org/license/mit)
