# git-tree-compare

A desktop app for reviewing open pull requests, file by file, from the keyboard.
Marking a file reviewed here marks it viewed on GitHub.

Created by **Tin Nguyen**.

![git-tree-compare with the Ranked file list, a diff, and Teach me explaining one hunk](docs/teach-me.png)

## Features

- Every open pull request in a repository, with the ones waiting for your review first
- Open a pull request without checking it out: your branch and uncommitted work stay as they are
- Review a single commit, or a branch against its base, without a pull request
- Changed files as a folder tree, grouped by review state in reading order, or **Ranked** by Claude into Must read, Skim and Skip, with status, line counts, and filtering
- **Teach me** on any hunk: what changed and why, the questions a reviewer will ask with an answer, and where the hunk is thin, in English or Vietnamese
- Lock files, generated files, pure renames and whitespace-only changes folded out of the way
- Split or unified diff, optional whitespace ignore, and hunk navigation
- Press `x` to mark a file reviewed, here and on GitHub, then move to the next unreviewed file
- Viewed state comes from GitHub, and files changed since you viewed them are flagged
- Review threads inline in the diff, with reply and resolve, and notes per file
- Draft comments on lines and files, then finish the review with a verdict in one go
- Run a command (such as tests) against the changed files, and see a pull request's CI checks
- Embedded terminal in the repository, toggled with `` Ctrl+` ``
- Export a Markdown summary or a `.patch` file

## Install

1. Download the latest zip from the [Releases](https://github.com/tinwritescode/git-tree-compare/releases) page.
2. Unzip it and move `git-tree-compare.app` to `/Applications`.
3. Open it. If macOS blocks it the first time, right-click the app and choose **Open**.

The app checks for a newer release when it starts. When one exists, the banner offers **Install and restart**, which replaces the app and reopens it. Releases without a checksum file only offer **Download**.

### Requirements

- macOS and `git` on your `PATH`
- [GitHub CLI](https://cli.github.com/) (`gh`), logged in
- A local clone of the repository you review
- An editor such as [Zed](https://zed.dev/) if you want to open files from the app (optional)

## Usage

### Open a repository

- Open the app and choose **Open repository…**. Type a few words to find a folder (`metrics mai` finds `air-metrics-api.feat-mai-pull`), type a path that starts with `/` or `~` to go anywhere, or pick a recent one.
- Or from a terminal, pass the path:

```bash
git-tree-compare /path/to/repo
```

A second launch with a path hands the repository to the running window.

A link of the form `git-tree-compare://open?repo=owner/name&pr=N` opens that pull request. The app looks for the clone among your recent repositories and the folders beside them. If it finds none, open the clone once from the app and use the link again.

To install the `git-tree-compare` command, press `⌘K` in the app and choose **Install 'git-tree-compare' command in PATH**. The app writes it to the first of `~/.local/bin`, `/usr/local/bin` or `/opt/homebrew/bin` that your shell's `PATH` lists, and keeps it up to date after each app update.

### Pick a pull request

The app lists every open pull request and refreshes the list every minute. If your checked-out branch has an open pull request, it opens directly. Press `p` to go back to the list.

The **Local** group lists your checked-out branch, when it has commits that the default branch lacks, and the last 5 commits on `HEAD`. Open one to review it without a pull request.

### Review a commit or a branch

Open your branch or a recent commit from the **Local** group in the list, or press `⌘K` and choose **Review a commit…** or **Review a branch…**. Pick from the list, or type any ref git understands, such as `HEAD~2`. For a branch, then pick the base it goes into; the default branch is listed first.

From a terminal:

```bash
git-tree-compare . --commit a1b2c3d
git-tree-compare . --branch feat/x
git-tree-compare . --branch feat/x --base staging
```

- A commit shows what it changed against its first parent.
- A branch shows what it adds since it left the base, as a pull request would. The base defaults to `main` or `master`, read from `origin` when it has that branch.
- `--branch` on a branch with an open pull request opens that pull request instead, so your marks reach GitHub. A `--base` other than the pull request's base keeps the branch review.
- Marks stay on this machine. Comments and GitHub sync apply to pull requests only.

### Review files

- Press `x`, or tick the box next to a file, to mark it reviewed. The app moves to the next unreviewed file.
- Select several files with `⌘`-click or `⇧`-click, then press `x` to mark them all.
- Press `x` on a reviewed file to unmark it, here and on GitHub.
- If GitHub cannot be reached, the mark stays on screen and the app keeps trying.
- A file tagged **changed** was changed by a push after you reviewed it.
- If you marked that file here, press `s` (or **Since my review** above the diff) to see only what changed after your review. When a force push removed the commit you reviewed, the whole pull request shows, with a note saying why.
- The header counts progress, such as "7 of 11 reviewed · 2 changed".

### Group files by state

Press `g`, or the tabs above the file filter, to switch between the folder tree, **By state** and **Ranked**. Pull requests start ranked; commits and branches start as folders. The app remembers your choice for each.

- **To review**, **Changed since you viewed** and **Reviewed** (closed at first) hold the files by their review state.
- Files are in reading order: migrations and schema, then types and models, code, tests, docs and config. A test sits right after the file it tests.
- **Folded** (closed at first) holds lock files, files marked `linguist-generated` in `.gitattributes`, renames with no changed lines, and whitespace-only changes, each with its reason. They still count toward your progress and can be marked.
- `↑` `↓` and `x` follow the order on screen.

### Ranked

![The Ranked tab: Must read and Skim tiers, each file with a one-line why](docs/ranked.png)

**Ranked** puts the riskiest files first, in three tiers: **Must read**, **Skim** and **Skip**. Each file carries one line on why it is there.

- Until Claude's brief is done, files are ranked by type: code, types and schema are Must read; tests, docs and config are Skim; lock files, generated files, pure renames and whitespace-only changes are Skip. The note above the list says which ranking you see, and what Claude is reading meanwhile.
- When Claude's ranking arrives, rows slide into their new tiers. Claude ranks by risk first and by how much else depends on a file second, never by size.
- Each tier shows how many of its files you reviewed. Reviewed files sink to the bottom of their tier and dim. **Skip** is closed at first.
- Drag the edge between the file list and the diff to widen the list, or focus it and use `←` `→`. Double-click it to reset.

### Right-click a file

- **Open in editor** opens the file. For a pull request it opens a read-only copy of the file at the pull request's head, so it matches the diff whatever branch is checked out. For a commit or branch it opens your local copy.
- **Open working copy** (pull requests only) opens your local copy instead, which may differ from the pull request if another branch is checked out. The arrow beside the editor button offers it too.
- **Copy path** copies the path, or all selected paths.
- **Mark reviewed** marks the file, or the whole selection, as reviewed.

### Comments

Press `⇧C` to list review threads and conversation comments, grouped by file.

- Open a file from the list to jump to its diff. Review threads appear under the line they were left on.
- Each file in the tree shows the number of open threads on it.
- **Reply** and **Resolve** (or **Reopen**) sit under each thread, inline and in the list. They post on GitHub when you click them.

### Draft comments and Finish review

Nothing you draft reaches GitHub until you finish the review.

- Click a line in the diff, then press `c` (or **Comment**) to draft a comment under it. With no line clicked, `c` drafts a comment on the whole file. GitHub takes line comments only on changed lines and the 3 lines around them, and not while the diff shows only the changes since your review.
- Drafts show in the diff with a dashed outline, and each file in the tree shows how many it has. Edit or delete them there. They are saved on this machine and survive a restart.
- **Add to review**, under a file's note, turns the note into a file comment.
- Press `⌘↵` (or **Finish review**) to choose Comment, Approve or Request changes, write a summary, and post it with every draft in one review. Requesting changes needs a summary or a draft. On your own pull request GitHub only lets you comment. If GitHub refuses the review, nothing is posted, your drafts stay, and the sheet shows what GitHub said.
- For a commit or branch, Finish offers **Copy summary** (Markdown with your notes and drafts) and **Export patch**.

### Claude: brief, findings, Teach me and Ask

When [Claude Code](https://claude.com/claude-code) (`claude`) is installed, opening a pull request or a branch asks Claude for a brief in the background. Nothing shows when `claude` is not installed.

- Claude's brief runs in the background and is not shown as a card. It ranks the files in the **Ranked** tab, which says what Claude is reading meanwhile, and marks the hunks worth a look.
- Files Claude thinks are risky get a dot in the tree; hover it for why. When the brief splits the change into steps, **To review** is grouped by them.
- **Teach me** explains one hunk in the panel on the right, as Claude writes: **What changed**, **Why**, the questions a reviewer is likely to ask with an answer, and where the hunk is thin. Press `e` for the hunk around the line you clicked (or the first hunk in view), or click **Teach me** on a hunk header. It shows on hover, and always on the hunks Claude marks **Worth a look**. `Esc` stops it and closes the panel.
- On your own pull request or a local branch, Teach me speaks to you as the author ("If a reviewer asks… You can say"). On someone else's, it speaks to you as the reviewer ("The author's case", "Where to push").
- **EN** / **VI** in the panel asks again in English or Vietnamese, and the app remembers the choice. `‹` goes back to the hunk explained before.
- The suggested follow-ups, or a question typed under them, go to the Ask conversation, naming the file and hunk. Ask then has a `‹ Teach me` button back.
- Press `a` to ask Claude about the change. The panel keeps the conversation for this head while the app runs; a push starts a new one. `Enter` sends, `⇧Enter` starts a new line, `Esc` stops Claude and closes the panel.
- Findings are off by default to save tokens. Turn them on in `⌘K` (**Turn Claude findings on**) to have Claude look for possible bugs, risks, missing tests and nits once the brief is done, each under its line in a dashed **Claude · possible bug** card. Only findings on a line GitHub takes a comment on are shown. Press `f` or `⇧F` to go to the next or previous one, `y` to accept it as a draft comment you can edit, `d` to dismiss it, or click **Why?** to ask Claude about it in the Ask panel. Accepted and dismissed findings stay hidden for that head. A branch review gets findings too when enabled.
- When a push changed files after you reviewed them, each open thread gets Claude's read: looks addressed, not addressed, or unclear, with the code that shows it. Claude never resolves a thread; the **Resolve** button stays yours.
- In a draft comment, `⌘⇧P` asks Claude to polish it. The rewrite shows as a word diff against your words; **Accept** takes it, **Keep mine** drops it.
- In the Finish sheet, **Draft summary with Claude** fills the summary from your draft comments and verdict, for you to edit. It never submits.
- Claude reads a read-only checkout of the head commit, with only its Read, Grep and Glob tools (none for polish and summaries), and treats the pull request's text and diff as untrusted data. The checkout is removed when the review closes or the app quits. A brief, findings or a Teach me answer is kept on this machine per commit and model, so opening the same head again costs nothing; **Re-run Claude brief** in `⌘K` writes the brief again (and findings, when enabled). A brief may spend up to $1, findings $2, the since-your-review read $0.50, a Teach me answer $0.50, a question in Ask $1, a polish or summary $0.10, and a PR description $0.50.
- In `⌘K`: **Turn Claude findings on** (or **off**) toggles findings (off by default); **Claude model…** picks the model for each kind of Claude task (Opus 5.5 by default).
- Except for findings, Claude is always on when the `claude` CLI is installed; there is no switch to turn it off.

### Open a pull request after reviewing your branch

When you review your own branch, the Finish sheet also offers to open its pull request. **Draft PR description** asks Claude for a title and description you can edit. **Create pull request…** shows exactly what will be created (base, branch, title and description) and runs `gh pr create` only when you confirm. The app never pushes: if origin does not have the commits you reviewed, it says so and offers nothing until you push.

## Keyboard shortcuts

Press `?` in the app to see this list.

| Keys | Action |
| --- | --- |
| `↑` `↓` | Previous or next file, or row in the list |
| `Enter` | Open the pull request, branch or commit |
| `p` | Back to all pull requests |
| `/` | Filter |
| `⌘K` | All commands |
| `⌘P` | Go to file |
| `⇧⌘F` | Search the changed files at the pull request's head |
| `x` | Mark reviewed here and on GitHub (or unmark) |
| `⌘`-click | Add or remove a file from the selection |
| `⇧`-click | Select a range of files |
| `Esc` | Close the Claude panel (stopping Claude), clear the selection, or the line you clicked |
| `c` | Comment on the line you clicked, or on the file |
| `⌘↵` | Finish review; in the Finish sheet, submit |
| `e` | Teach me on the hunk around the line you clicked, or the first hunk in view |
| `a` | Ask Claude about the change |
| `f` `⇧F` | Next or previous Claude finding |
| `y` | Accept the focused finding as a draft comment you can edit |
| `d` | Dismiss the focused finding for this head |
| `⌘⇧P` | In a draft comment, Claude polishes it; you accept or keep yours |
| `[` `]` | Previous or next hunk |
| `v` | Split or unified view |
| `b` | Ignore whitespace |
| `s` | Whole pull request, or only the changes since your review (files a push changed after you reviewed them) |
| `n` | Note for the file |
| `⇧C` | Comments |
| `o` | Open the file in your editor (read-only at the head for a pull request) |
| `g` | Switch the file list between Folders, By state and Ranked |
| `t` | Run a command, and see the pull request's checks |
| `r` | Refresh |
| `` Ctrl+` `` | Show or hide the terminal |
| `?` | Show or hide the shortcut list |

## Build from source

Requires Rust, Node.js, and the Xcode command line tools.

```bash
cd frontend && npm install
npx tauri build
```

`tauri build` runs from `frontend`, where the Tauri CLI is installed, and finds the app in `../src-tauri`. The app is written to `src-tauri/target/release/bundle/macos/git-tree-compare.app`. Run the tests with `cargo test` in `src-tauri` and `npm test` in `frontend`. `npx tauri dev` runs the app with the frontend reloading as you edit.

### Publish a release

Bump `version` in `src-tauri/Cargo.toml`, which is the only place the version is set, then build:

```bash
cd frontend && npx tauri build
cd ../src-tauri/target/release/bundle/macos
ditto -c -k --keepParent git-tree-compare.app git-tree-compare-macos.zip
shasum -a 256 git-tree-compare-macos.zip > git-tree-compare-macos.zip.sha256
```

Create a GitHub release with a `v<version>` tag and attach both files. The `.sha256` file is what lets installed copies update in place, so leave it out only if you want the release to be download-only.

## Author

Tin Nguyen
