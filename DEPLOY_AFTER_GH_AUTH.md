# Deploy After GitHub CLI Authentication

Run these commands after GitHub CLI is authenticated.

```powershell
cd C:\AI_REVENUE_SPRINT_100_24H\PUBLIC_TRUST_ASSETS_SITE
gh auth status
gh repo create minecraft-micro-diagnostics --public --source . --remote origin --push
gh api -X POST repos/:owner/minecraft-micro-diagnostics/pages -f source.branch=main -f source.path=/
gh repo view --web
```

If Pages already exists, use:

```powershell
gh api -X PUT repos/:owner/minecraft-micro-diagnostics/pages -f source.branch=main -f source.path=/
```

Expected verification URLs after Pages finishes building:

```text
https://<owner>.github.io/minecraft-micro-diagnostics/
https://<owner>.github.io/minecraft-micro-diagnostics/log-triage/
https://<owner>.github.io/minecraft-micro-diagnostics/proof-assets/sample_minecraft_crash_report.png
https://<owner>.github.io/minecraft-micro-diagnostics/marketplace/
https://<owner>.github.io/minecraft-micro-diagnostics/cleansheet-preview/
```
