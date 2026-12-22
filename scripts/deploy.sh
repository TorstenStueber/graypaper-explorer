#!/bin/sh
# Build the app and publish dist/ as the only commit of the gh-pages branch.
set -e
cd "$(dirname "$0")/.."
npm run build:app
touch dist/.nojekyll
index=$(mktemp -d)/index
tree=$(GIT_INDEX_FILE=$index git --work-tree=dist add -A -f . && GIT_INDEX_FILE=$index git write-tree)
commit=$(git commit-tree "$tree" -m "Deploy $(git rev-parse --short HEAD)")
git push --force origin "$commit:refs/heads/gh-pages"
