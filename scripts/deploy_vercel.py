"""Put site/ from a git commit live on Vercel production through the REST API.

Use this only while the Vercel project isn't connected to GitHub (after that,
merging to main deploys by itself). Run from the repo root after merging:

    python3 scripts/deploy_vercel.py              # deploys origin/main
    python3 scripts/deploy_vercel.py --dry-run    # checks access and lists files

No token goes in this file or the command: the cloud environment's proxy adds
the Vercel credential to requests for api.vercel.com. Standard library only.
"""
import hashlib, json, subprocess, sys, time, urllib.error, urllib.parse, urllib.request

API = "https://api.vercel.com"
TEAM = "limitless-mind-set"
PROJECT = "limitless-mindset"
REPO_URL = "https://github.com/vikutee/limitless"


def call(method, path, body=None, data=None, headers=None, **query):
    query["slug"] = TEAM
    url = f"{API}{path}?{urllib.parse.urlencode(query)}"
    hdrs = dict(headers or {})
    if body is not None:
        data = json.dumps(body).encode()
        hdrs["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, method=method, headers=hdrs)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def git(*args, raw=False):
    out = subprocess.run(["git", *args], check=True, capture_output=True).stdout
    return out if raw else out.decode().strip()


def main():
    dry = "--dry-run" in sys.argv
    refs = [a for a in sys.argv[1:] if not a.startswith("--")]
    ref = refs[0] if refs else "origin/main"
    status, project = call("GET", f"/v9/projects/{PROJECT}")
    if status != 200:
        sys.exit(f"Vercel API not reachable ({status}): {json.dumps(project)[:300]}")
    if project.get("link"):
        print("Note: the project is connected to GitHub, so merging to main already deploys.")
    sha = git("rev-parse", ref)
    paths = [p for p in git("ls-tree", "-r", "--name-only", ref, "site/").splitlines() if p]
    print(f"{len(paths)} files in site/ at {ref} ({sha[:7]}); rootDirectory={project.get('rootDirectory')}")
    if dry:
        return
    manifest = []
    for p in paths:
        content = git("show", f"{ref}:{p}", raw=True)
        digest = hashlib.sha1(content).hexdigest()
        st, res = call("POST", "/v2/files", data=content,
                       headers={"Content-Type": "application/octet-stream", "x-vercel-digest": digest})
        if st not in (200, 201):
            sys.exit(f"upload failed for {p}: {st} {json.dumps(res)[:200]}")
        manifest.append({"file": p, "sha": digest, "size": len(content)})
    body = {
        "name": PROJECT, "target": "production", "files": manifest,
        "projectSettings": {"framework": None, "buildCommand": None, "installCommand": None,
                            "outputDirectory": None, "devCommand": None, "rootDirectory": "site"},
        "gitMetadata": {"remoteUrl": REPO_URL, "commitRef": "main", "commitSha": sha,
                        "commitMessage": git("log", "-1", "--format=%s", ref),
                        "commitAuthorName": git("log", "-1", "--format=%an", ref), "dirty": False},
    }
    st, dep = call("POST", "/v13/deployments", body=body, skipAutoDetectionConfirmation=1)
    if st >= 300:
        sys.exit(f"deployment failed: {st} {json.dumps(dep)[:400]}")
    for _ in range(80):
        st, info = call("GET", f"/v13/deployments/{dep['id']}")
        if info.get("readyState") in ("READY", "ERROR", "CANCELED"):
            break
        time.sleep(3)
    print("deployment", dep["id"], info.get("readyState"))
    if info.get("readyState") != "READY":
        sys.exit(1)
    st, aliases = call("GET", f"/v2/deployments/{dep['id']}/aliases")
    print("live at:", ", ".join(a["alias"] for a in aliases.get("aliases", [])))


if __name__ == "__main__":
    main()
