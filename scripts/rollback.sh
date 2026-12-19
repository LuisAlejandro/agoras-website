#!/usr/bin/env bash
set -euo pipefail

if [[ ${1:-} != release || ! ${VERSION:-} =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo 'Usage: make undo-release VERSION=x.y.z' >&2
    exit 1
fi

branch=release/$VERSION
if [[ -n $(git status --porcelain) ]]; then
    echo 'Rollback requires a clean checkout.' >&2
    exit 1
fi
git fetch origin --tags master develop
remote=$(git ls-remote origin "refs/heads/$branch" "refs/tags/$VERSION")
tag=$(git rev-parse --verify -q "refs/tags/$VERSION^{commit}" || true)
if [[ -n $tag && $tag != $(git rev-parse origin/master) ]]; then
    echo 'Tag is not the current production tip. Inspect manually.' >&2
    exit 1
fi
if [[ -z $tag && -z $remote ]] && ! git show-ref --verify --quiet "refs/heads/$branch"; then
    echo 'No release refs to roll back.'
    exit 0
fi

# Cancel only this release's jobs, and wait before removing any refs.
cancel_runs() {
    local runs run status
    runs=$(gh run list "$@" --json databaseId,status --jq '.[] | select(.status != "completed") | .databaseId')
    for run in $runs; do
        gh run cancel "$run" || true
        gh run watch "$run" || true
        status=$(gh run view "$run" --json status --jq .status)
        [[ $status == completed ]] || exit 1
    done
}
cancel_runs --workflow push.yml --branch "$branch"
if [[ -n $tag ]]; then
    cancel_runs --workflow push.yml --branch master --commit "$tag"
    cancel_runs --workflow release.yml --commit "$tag"
    # Revert the production merge, even on a first release with no prior tag.
    # Never rewrite shared history or discard the fixes on develop.
    git rev-parse --verify "$tag^2" >/dev/null
    git switch master
    git merge --ff-only origin/master
    [[ $(git rev-parse HEAD) == "$tag" ]] || exit 1
    git revert -S --no-edit -m 1 "$tag"
    git push origin master
    if gh release view "$VERSION" >/dev/null 2>&1; then
        gh release delete "$VERSION" --yes
    fi
    if grep -Fq "refs/tags/$VERSION" <<< "$remote"; then
        git push origin --delete "refs/tags/$VERSION"
    fi
    git tag -d "$VERSION"
fi
git switch develop
if grep -Fq "refs/heads/$branch" <<< "$remote"; then
    git push origin --delete "$branch"
fi
if git show-ref --verify --quiet "refs/heads/$branch"; then
    git branch -D "$branch"
fi
