# Git + Forgejo Guide

A static, multi-tab guide site that walks through setting up Git and a self-hosted Forgejo server, plus CI that publishes a .NET 6 project after every push to `main`.

**Live site:** https://muhamaddarulhadi.github.io/Git-Forgejo/

No build step and no dependencies: open `index.html` in a browser, or use the live site above.

## What's inside

| Tab | Covers |
|---|---|
| Overview | What Git and Forgejo are, and what this guide sets up |
| Platforms | Windows PC, Windows Server, Linux, and where GitLab fits |
| Install Git | Installing and updating Git (install it before Forgejo or GitLab) |
| First repo | `git init`, first commit, remote and push (Forgejo first) |
| .gitignore | Rules, nested files, what `git add` skips |
| Commands | Everyday Git commands |
| Forgejo | Docker Compose setup (`D:\Forgejo`) |
| Runner | Repo-scoped runner, root user, runner name input box (`D:\Forgejo-Runner`) |
| Workflow | `.forgejo/workflows/publish.yml`: `dotnet clean`, `dotnet publish -c Release -o out`, copy to `D:\SYSTEM\PUBLISH\<repo>\<date>`, keep the latest 5 |
| Team | Branches, pull requests, merging into `main`, branch protection |
| Windows Server | Install on Windows Server (Hyper-V Linux VM) |
| Linux server | Install Forgejo and the runner on Linux |
| GitLab | GitLab CE install notes |
| Troubleshooting | Every error met while building this, with fixes |

Each tab has Do / Don't / You can / You can't boxes.

## Folder layout

```
git-forgejo-guide/
├── index.html        main page, all tabs
├── css/style.css     dark/light themes and layout
├── js/app.js         tabs, theme toggle, copy buttons, runner-name input
├── favicon.svg
├── favicon.ico
└── README.md
```

## Using it

1. Open `index.html` in any modern browser (double-click it).
2. Pick a tab on the left. The URL hash remembers your tab.
3. On the Runner tab, type your runner name once. It fills into the commands.
4. Use the copy button on a code block to copy it.

## Notes

- The server address is shown as `<server-ip>`. Replace it with your own.
- Paths in the guide assume `D:\Forgejo`, `D:\Forgejo-Runner` and `D:\SYSTEM\PUBLISH`. Change them if your layout differs.
- Docker reference: https://muhamaddarulhadi.github.io/Docker/
- Made by https://github.com/muhamaddarulhadi

## Updating

The files in this folder are refreshed to the latest version on request. A copy is also published as a Claude artifact.
