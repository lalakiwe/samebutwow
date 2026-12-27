# SameButWow contributor instructions

## Pull request auto-merge

When the task includes merging a pull request into `main`, enable GitHub Auto-merge on that PR. The repository setting makes Auto-merge available per PR.

Use `gh pr merge PR_NUMBER --auto --merge`, replacing `PR_NUMBER` with the pull request number. GitHub merges the PR when it is eligible and all nine [required CI checks](https://github.com/lalakiwe/samebutwow/rules/30655242) pass. The checks are `fast`, `e2e render`, and `e2e media` on Ubuntu, macOS Intel, and Windows. If every requirement is already satisfied, the command can merge immediately.

Check `gh pr view PR_NUMBER --json state,autoMergeRequest,url` to confirm whether Auto-merge is queued or the PR is merged. The `main` CI run verifies the result after the merge.
