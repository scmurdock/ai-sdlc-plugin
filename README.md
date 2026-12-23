# AI SDLC tutor plugin

Claude Code plugin for the AI SDLC learning app. It can set goals and create a plan the same way as the LMS goals page, then teaches from the lesson the LMS returns. The LMS records study time. The plugin holds no lesson content and no token.

The marketplace and the plugin are this repository. Installed copies follow `main`, because the plugin sets no version number.

## Install

1. Sign in to the LMS and open Settings.
2. Create a personal access token. Copy it when it is shown. It is not shown again.
3. Add each related training project on that page. For a GitHub repository, enter `owner/repo`, the same key the plugin sends for a GitHub remote. For a project with no git remote, enter the directory name.
4. In Claude Code:

```text
/plugin marketplace add scmurdock/ai-sdlc-plugin
```

Or from a shell:

```bash
claude plugin marketplace add scmurdock/ai-sdlc-plugin
```

5. Install the plugin:

```text
/plugin install tutor --marketplace scmurdock/ai-sdlc-plugin
```

You can also open `/plugin` and install **tutor** from the `ai-sdlc` marketplace.
6. When Claude Code asks for the token, paste the one from Settings. The LMS address defaults to `https://ai-coaching-lms-zeta.vercel.app`. Change it only when you are pointing at another deployment of the same app.

The plugin repository is public and contains no secret.

## Update

With auto-update turned on for the marketplace, Claude Code picks up a new commit on `main` when a session starts. Otherwise update the plugin from the `/plugin` panel.

## Goals and plan

If the engineer has not set goals yet, the tutor asks the same questions as the LMS goals page: up to three goals, where they are starting from, the languages, frameworks, and other technologies they use, how they want to take part, weekly time, and difficulty. The starting point and the technology list are required. Someone who already has a plan can change the technology list and ask the tutor to regenerate a lesson. Someone who takes part in the weekly session only still gets a plan that lists things to do. It reads the answers back, saves them only after the engineer confirms, and waits for the plan. Changing goals later works the same way. The goals page in the LMS still works, and both places save through the same rules.

When the engineer creates a plan or goes over goals and has no training project yet, the tutor asks them to search GitHub and choose at least one repository. The plan is not built until that repository is registered.

## What gets recorded

On each prompt, a hook sends the Claude Code session id and the project key. It does not send the prompt, source code, a diff, or a local path.

- While a lesson study session is open for that Claude Code session, the time counts as lesson time.
- Otherwise, if the project key is one you registered in Settings, the time counts as project work for that project.
- Any other project records nothing.

Project-work minutes are shown beside the weekly lesson minutes. They do not count toward the weekly lesson target. You can delete a project-work session on the plan page.

Ask the tutor how your time compares with the plan. It reads this week's lesson minutes from the LMS and compares them with the weekly target from your goals. Those are the same minutes the plan page shows.

The project key is the git remote. A GitHub remote is sent as `owner/repo`. Another host is sent as `host/path`. When the working tree has no remote, the key is the directory name.

## Check the plugin

From a clone of this repository:

```bash
claude plugin validate .
node --test scripts/project-key.test.mjs
```

`claude plugin validate` checks the manifest, the MCP entry, and the skill. The test checks that a remote becomes the project key the settings page expects.

## License

MIT
