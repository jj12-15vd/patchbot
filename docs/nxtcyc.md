# PatchBot: Next-Cycle Improvements

The best improvements are easier setup, clearer next actions, and more readable reports. These address user friction while keeping the prototype manageable.

These recommendations respond to possible neutral or negative user reactions. They are hypotheses based on the prototype's current scope, not measured user feedback.

A trap to avoid is treating every neutral feature as something that needs replacing. JSON and the Go/Node.js stack already serve useful purposes; improve how users benefit from them.

## 1. Make installation easier

**Priority: High**

**Current friction:** Users must meet runtime requirements, install helper dependencies, and potentially configure PATH before getting value.

**Suggested improvements:**

- Offer prebuilt distributions for the platforms you can support.
- Add a `patchbot doctor` command that checks Node.js, helper availability, and configuration, then gives specific corrective commands.
- Make the prebuilt installation route prominent in the README. The existing built distribution already avoids requiring Go at runtime.

**User benefit:** Users spend less time troubleshooting setup. This also reduces the visible cost of using two languages.

## 2. Turn findings into clear next actions

**Priority: High**

**Current friction:** Users get evidence and advisory fix information, but still need to decide what to do.

**Suggested improvements:** Add a short "Next step" to each finding, based on available evidence:

- For a direct dependency, suggest inspecting the advisory's fixed version and upgrade compatibility.
- For a transitive dependency, identify the direct parent package to investigate.
- When fix information is missing, point users to the advisory for manual investigation.

**User benefit:** The report becomes useful to beginners without requiring automatic patching.

**Engineering distinction:** An advisory's fixed version is different from a verified compatible upgrade. The prototype currently establishes the former when supplied, not the latter. Recommendations should preserve that distinction.

## 3. Make warnings easier to act on

**Priority: High**

**Current friction:** Coverage warnings can overwhelm users or leave them unsure whether the scan is useful.

**Suggested improvements:**

- Group repeated warnings.
- Explain what happened, what evidence is missing, and what the user can do next.
- Keep detailed diagnostics available in JSON or an optional verbose view.

**User benefit:** Users understand partial results without overlooking limitations.

**Engineering guidance:** Preserve warnings that affect correctness; simplify their presentation. Incomplete coverage must remain visible.

## 4. Make terminal output easier to scan

**Priority: Medium**

**Current friction:** Rule IDs, context flags, and detailed explanations compete for attention.

**Suggested improvements:**

- Start with a compact summary.
- Put the package, priority, readable dependency chain, and next action first.
- Offer additional details on request.
- Explain that `manual_review` means uncertainty requiring investigation.

**User benefit:** Users can find a useful starting point quickly.

For example, an illustrative finding could read:

```text
HIGH — package-b@1.2.3
Introduced through: your project → package-a → package-b
Why: High advisory severity; production dependency path.
Next step: Check whether an update to package-a resolves package-b.
```

This is a proposed presentation using fictional package names, not current output or a verified upgrade recommendation.

## 5. Set accurate expectations around "PatchBot"

**Priority: High**

**Current friction:** The name may suggest automatic fixes.

**Suggested improvements:**

- Use a clear subtitle in the README and CLI help, such as "Find and prioritize npm dependency vulnerabilities."
- Make guided remediation the next milestone if fixing is central to the intended product.

**User benefit:** Users understand what success looks like before trying the prototype.

## 6. Expand project support based on observed demand

**Priority: Later**

**Current friction:** Workspaces, pnpm, and Yarn projects fall outside the supported scope.

**Suggested improvements:**

- First make unsupported-project errors explain the supported scope clearly.
- Record which unsupported setups testers actually use.
- Implement the most requested setup first.

**User benefit:** Coverage expands where it matters to the intended audience.

**Engineering guidance:** Supporting every package manager immediately would add substantial implementation and validation work. Let observed demand guide the expansion.

## 7. Make JSON useful to its intended audience

**Priority: Medium**

**Current friction:** Beginners may see little value in structured output.

**Suggested improvements:**

- Add a small example script that reads the report and lists high-priority findings.
- Document how scripts should handle partial scans and exit codes.
- Build on the existing schema version and JSON contract.

**User benefit:** Automation-oriented users can see a practical use for JSON reports.

## Recommended sequence

For a student project, tackle these improvements in this order:

1. Reduce installation friction.
2. Add clear next actions to findings.
3. Improve report readability and warning explanations.
4. Test the changes with intended users.
5. Use the results to prioritize JSON examples and broader project support.

Keep Go and Node.js unless a concrete maintenance or distribution problem shows that changing the stack would solve it. Users primarily experience the stack through setup, reliability, and performance.

## Validate with users

Give testers a project to scan and ask them to choose the first finding they would investigate. Observe whether they can install the tool, understand the report, and explain their choice. Record which information helps, which they ignore, and where they get stuck.

This tests the prototype's main promise: helping someone turn vulnerability findings into a clear next action.

## Implementation Roadmap for a More Functional Prototype

The scanning foundation already exists. To make PatchBot more useful, build a complete user journey:

**Install → scan → understand the finding → choose a next action → verify the result.**

The main gap is the transition from "here is a vulnerability" to "here is a practical way to investigate or resolve it." More features alone will not close that gap.

The steps below describe proposed work, not functionality already implemented.

### 1. Environment check and easier installation

Add `patchbot doctor` to check the Node.js version, analyzer dependencies, and helper location. Each failure should explain how to fix it.

Provide a prebuilt distribution for the first supported platform, with clear installation instructions.

**Implementation location:** Extend `internal/cli`; add an environment-check module; update the build and installation scripts.

**Success criterion:** A new user can install PatchBot and complete the demo using the documented steps.

### 2. Actionable recommendations for each finding

Add structured next steps, using dependency paths and advisory information:

| Finding | Suggested action |
| --- | --- |
| Vulnerable direct dependency | Inspect supplied fixed versions and assess an upgrade |
| Vulnerable transitive dependency | Identify the direct dependency bringing it in and investigate an update |
| Missing fix information | Link to the advisory and explain what needs manual investigation |
| Unknown dependency context | Explain what information is missing |

**Implementation location:** Create a remediation-planning module, such as `internal/remediation`, and extend the finding model and report.

**Success criterion:** A user can identify what to investigate next without interpreting raw flags.

**Engineering guidance:** A fixed version in an advisory does not establish that upgrading to it is compatible with the project. Recommendations should state what has actually been checked.

### 3. Concise report with optional detail

Show priority, package, readable dependency chain, reason, and next action first. Put extensive evidence behind a verbose option.

Group repeated coverage warnings and explain their effect on the result. The existing stage statuses and coverage fields already provide the foundation.

**Implementation location:** `internal/report`, with options in `internal/cli`.

**Success criterion:** A beginner can explain why a finding appears near the top and whether the scan is complete.

### 4. Verify progress after an update

Let users save a report and compare it with a later scan. Show findings that were resolved, remain, or appeared.

Comparison must account for incomplete scans: a missing finding cannot automatically count as resolved when relevant coverage failed.

**Implementation location:** Add report-comparison logic and a CLI command.

**Success criterion:** After updating a dependency, users can see whether the affected package still has the reported vulnerability.

### 5. Useful JSON example

Build a small script that reads PatchBot's JSON and lists findings requiring attention. Include handling for scan status and exit codes.

**Implementation location:** An `examples/` directory and the JSON documentation.

**Success criterion:** An automation-oriented user can adapt the example without studying the implementation.

JSON does not need to become exciting to everyone; it needs to work well for its intended users.

### 6. Broader support after testing demand

Test with users before choosing between workspaces, pnpm, or Yarn support. Record which unsupported setups actually prevent adoption.

**Implementation location:** Primarily the dependency analyzer and target validation.

**Success criterion:** The next supported setup addresses an observed blocker.

### Recommended next-cycle scope

Scope the next release to **doctor, actionable recommendations, and clearer reports**. Keep Go and Node.js; changing the stack would not directly address these gaps.

Write a concrete acceptance scenario before coding:

> A developer scans an npm project, identifies the direct dependency responsible for a vulnerable transitive package, understands the evidence and limitations, and knows what update to investigate.

Test that scenario with a few target users. Observe where they get stuck, fix those points, and add report comparison next. This turns the improvement list into a manageable implementation sequence.
