# Minecraft Log Triage Web Tool

Static buyer-facing demo and fulfillment helper.

Open locally:

```text
C:\AI_REVENUE_SPRINT_100_24H\MINECRAFT_LOG_TRIAGE_WEB_TOOL\index.html
```

Sample-filled preview:

```text
C:\AI_REVENUE_SPRINT_100_24H\MINECRAFT_LOG_TRIAGE_WEB_TOOL\index.html?sample=1
```

What it does:
- Runs in the browser only.
- Lets a buyer paste `latest.log` or a crash report.
- Detects common categories:
  - missing dependency
  - duplicate mod
  - wrong loader family
  - wrong Minecraft version
  - Java mismatch
  - Mixin error
  - out of memory
  - native crash
  - config parse error
- Shows suspicious lines and first safe steps.
- Includes Ko-fi and Freelancer order links.
- Screenshot asset: `screenshot.png`.

Limits:
- No guaranteed fix.
- No file upload.
- No remote access.
- No credentials.
- A human diagnosis is still needed when the log is ambiguous.

Send this demo to buyers:

```text
I made a small local-browser Minecraft log triage demo. You can paste a crash log and it shows likely category, suspicious lines, and first safe steps. It does not upload anything.

If you want a focused human read:
$5 quick read: https://ko-fi.com/s/f633f838e4
$10 priority diagnosis: https://ko-fi.com/s/13a39a4a55
$20 log + modlist mini-audit: https://ko-fi.com/s/7ca8291a5a
Freelancer crash diagnosis: https://www.freelancer.com/service/debugging/minecraft-crash-log-and-small-bug-diagnosis
Freelancer modpack mini-audit: https://www.freelancer.com/service/minecraft/minecraft-modpack-log-mini-audit
```
## Navigation

- [Parent folder](../README.md)
