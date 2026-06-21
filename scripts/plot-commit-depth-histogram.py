#!/usr/bin/env python3
"""Generate Figure 10: commit-depth histogram from git-scrapper report.json."""

from __future__ import annotations

import json
import sys
from pathlib import Path

try:
    import matplotlib.pyplot as plt
    import matplotlib.ticker as mticker
except ImportError as exc:  # pragma: no cover
    raise SystemExit(
        "matplotlib required: pip install matplotlib"
    ) from exc

TEAL = "#00D4AA"
GREY = "#6B7280"
REPORT_DEFAULT = Path(__file__).resolve().parent.parent / "output" / "report.json"
OUT_DIR_DEFAULT = Path(__file__).resolve().parent.parent / "output" / "figures"


def load_histograms(report_path: Path) -> tuple[list[dict], list[dict]]:
    with report_path.open(encoding="utf-8") as fh:
        data = json.load(fh)
    categories = data["paperStudy"]["versionControlDepthByCategory"]
    ai = next(c for c in categories if "AI agent configs" in c["label"])
    ci = next(c for c in categories if "GitHub Actions" in c["label"])
    return ai["histogram"], ci["histogram"]


def plot_figure(ai_hist: list[dict], ci_hist: list[dict], out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    buckets = [row["bucket"] for row in ai_hist]
    ai_pct = [row["pct"] for row in ai_hist]
    ci_pct = [row["pct"] for row in ci_hist]

    x = range(len(buckets))
    width = 0.38

    fig, ax = plt.subplots(figsize=(9, 5))
    ax.bar([i - width / 2 for i in x], ai_pct, width, label="AI agent configs (n=3,881)", color=TEAL)
    ax.bar([i + width / 2 for i in x], ci_pct, width, label="GitHub Actions workflows (n=16,405)", color=GREY)

    ax.set_xticks(list(x))
    ax.set_xticklabels(buckets, rotation=20, ha="right")
    ax.set_ylabel("Share of files (%)")
    ax.set_xlabel("Lifetime commit count per file")
    ax.set_title("Version-control depth: AI agent configs vs CI/CD workflows")
    ax.yaxis.set_major_formatter(mticker.FormatStrFormatter("%.0f%%"))
    ax.legend(loc="upper right")
    ax.grid(axis="y", linestyle=":", alpha=0.4)
    fig.tight_layout()

    png_path = out_dir / "fig10-commit-depth.png"
    svg_path = out_dir / "fig10-commit-depth.svg"
    fig.savefig(png_path, dpi=200)
    fig.savefig(svg_path)
    print(f"Wrote {png_path}")
    print(f"Wrote {svg_path}")


def main() -> None:
    report_path = Path(sys.argv[1]) if len(sys.argv) > 1 else REPORT_DEFAULT
    out_dir = Path(sys.argv[2]) if len(sys.argv) > 2 else OUT_DIR_DEFAULT
    ai_hist, ci_hist = load_histograms(report_path)
    plot_figure(ai_hist, ci_hist, out_dir)


if __name__ == "__main__":
    main()
