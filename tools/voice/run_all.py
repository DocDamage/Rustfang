"""Rustfang offline voice production entry point."""
import argparse
from contextlib import contextmanager
import json
import os
import subprocess
import sys

from inventory import ROOT, WORK, sha, write_json
from jobs import jobs_for, queue, read
from prepare_catalog import prepare
from qualify import check


OFFLINE = {flag: "1" for flag in ("HF_HUB_OFFLINE", "TRANSFORMERS_OFFLINE",
                                  "HF_HUB_DISABLE_TELEMETRY", "DO_NOT_TRACK")}


@contextmanager
def single_writer():
    WORK.mkdir(parents=True, exist_ok=True)
    lock = WORK / "voice-run.lock"
    with lock.open("x", encoding="utf-8") as f:
        f.write(str(os.getpid()))
    try:
        yield
    finally:
        lock.unlink()


def tool(name, *args, python=None):
    return subprocess.run([python or sys.executable, "-u", str(ROOT / "tools" / "voice" / name),
                           *map(str, args)], cwd=ROOT, env={**os.environ, **OFFLINE}, check=True)


def qualification():
    config = read("engines.json", {})
    lock = WORK / "install-lock.json"
    if not lock.is_file() or config.get("lock_id") != sha(lock):
        raise RuntimeError("Pinned local environment is missing or changed")
    install = read("install-lock.json")
    for name, files in install["model_files"].items():
        for rel, digest in files.items():
            model = WORK / "models" / name / rel
            if not model.is_file() or sha(model) != digest:
                raise RuntimeError(f"Model file changed: {name}/{rel}")
    return config


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--phase", choices=("prepare", "audition", "render", "stage", "publish"), default="render")
    parser.add_argument("--retry-failed", action="store_true")
    parser.add_argument("--limit", type=int)
    parser.add_argument("--takes", type=int, choices=(1, 2, 3, 4), default=2)
    parser.add_argument("--model", choices=("base", "base-small"), default="base")
    parser.add_argument("--key-prefix", default="")
    parser.add_argument("--skip-approved", action="store_true")
    parser.add_argument("--batch-size", type=int, choices=(1, 2, 3, 4))
    args = parser.parse_args()
    with single_writer():
        rows = prepare()
        report = {"phase": args.phase, "discovered": len(rows)}
        if args.phase == "prepare":
            write_json(WORK / "run-report.json", report)
            return
        if args.phase in {"stage", "publish"}:
            flags = ["--promote"] if args.phase == "publish" else []
            tool("release_stage.py", *flags)
            return
        config = qualification()
        profile = read("audition-profile.json", {})
        batch = args.batch_size or (profile.get("batch_size", 1) if args.model == profile.get("model") else 1)
        config = {**config, "qwen_model_dir": str(WORK / "models" / args.model), "batch_size": batch}
        audition = args.phase == "audition"
        tool("voice_profiles.py", python=config["qwen_python"])
        check(config)
        approvals = read("approvals.json", {}) if args.skip_approved else {}
        selected = [line for line in rows if line["key"].startswith(args.key_prefix) and line["id"] not in approvals]
        jobs, blocked = jobs_for(selected, config, audition, args.retry_failed, args.takes)
        if args.limit is not None:
            jobs = jobs[:args.limit]
        folder = "auditions" if audition else "takes"
        report.update({"queued": len(jobs), "blocked": blocked})
        write_json(WORK / "run-report.json", report)
        if jobs:
            try:
                worker = "batch_worker.py" if batch > 1 else "render_worker.py"
                try:
                    tool(worker, queue(jobs, config), python=config["qwen_python"])
                except subprocess.CalledProcessError:
                    if batch == 1:
                        raise
                    config["batch_size"] = 1
                    jobs, _ = jobs_for(selected, config, audition, args.retry_failed, args.takes)
                    if args.limit is not None:
                        jobs = jobs[:args.limit]
                    tool("render_worker.py", queue(jobs, config), python=config["qwen_python"])
            finally:
                tool("audition.py", folder, python=config["qa_python"])
        tool("audition.py", folder, "--verify", python=config["qa_python"])
        tool("assemble_all.py", folder, python=config["qa_python"])
        tool("audition.py", folder, "--verify", python=config["qa_python"])
        failed = [job["id"] for job in jobs if not (WORK / folder / job["id"] / "receipt.json").is_file()]
        report["failed"] = failed
        write_json(WORK / "run-report.json", report)
        if failed or (blocked and not audition):
            raise SystemExit(2)


if __name__ == "__main__":
    main()
