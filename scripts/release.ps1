param (
    [Parameter(Mandatory)]
    [ValidatePattern('^v?\d+\.\d+\.\d+')]
    [string]$Version
)

$ErrorActionPreference = 'Stop'

function Invoke-Git {
    git @args
    if ($LASTEXITCODE -ne 0) {
        throw "git $args failed ($LASTEXITCODE)."
    }
}

$tag = 'v' + ($Version -replace '^v')

if (!(git symbolic-ref -q HEAD)) {
    throw 'HEAD is detached: check out a branch first.'
}
Invoke-Git fetch --quiet --tags
if (git tag --list $tag) {
    throw "Tag $tag already exists."
}
$behind = git rev-list --count 'HEAD..@{u}'
if ($LASTEXITCODE -ne 0) {
    throw 'The branch has no upstream.'
}
if ($behind -ne '0') {
    throw 'The branch is behind its upstream: pull first.'
}

if (git diff HEAD --name-only) {
    git --no-pager diff HEAD --submodule=log
    $question = "Commit these changes and release $tag? (y/N)"
}
else {
    $question = "Nothing to commit. Tag HEAD as $tag and release it? (y/N)"
}
if ((Read-Host $question) -ne 'y') {
    exit 1
}

Invoke-Git add --update
if (git diff --cached --name-only) {
    Invoke-Git commit -m "release: $tag"
}
Invoke-Git tag $tag
Invoke-Git push --atomic origin HEAD $tag

Write-Host "Released $tag" -ForegroundColor Green
