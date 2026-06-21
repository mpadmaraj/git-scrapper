#!/usr/bin/env python3
"""Generate age-normalized commits/month figure from git-scrapper report.json."""

from __future__ import annotations

import json
import sys
from pathlib import Path

try:
    import matplotlib.pyplot as plt
except ImportError as exc:  # pragma: no cover
    raise SystemExit("matplotlib required: pip install matplotlib") from exc

TEAL = "#00D4AA"
GREY = "#6B7280"
REPORT_DEFAULT = Path(__file__).resolve().parent.parent / "output" / "report.json"
OUT_DIR_DEFAULT = Path(__file__).resolve().parent.parent / "output" / "figures"


def load_rates(report_path: Path) -> tuple[dict, dict, dict, dict]:
    with report_path.open(encoding="utf-8") as fh:
        data = json.load(fh)
    paper = data["paperStudy"]
    raw = paper["versionControlRateByCategory"]
    cohort = paper["cohortMatchedVersionControl"]["versionControlRateByCategory"]
    ai_raw = next(c for c in raw if "AI agent configs" in c["label"])
    ci_raw = next(c for c in raw if "GitHub Actions" in c["label"])
    ai_cohort = next(c for c in cohort if "AI agent configs" in c["label"])
    ci_cohort = next(c for c in cohort if "GitHub Actions" in c["label"])
    return ai_raw, ci_raw, ai_cohort, ci_cohort


def plot_figure(
    ai_raw: dict,
    ci_raw: dict,
    ai_cohort: dict,
    ci_cohort: dict,
    out_dir: Path,
) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    fig, axes = plt.subplots(1, 2, figsize=(10, 5), sharey=True)

    for ax, title, ai, ci in (
        (axes[0], "All files (file-age normalized)", ai_raw, ci_raw),
        (axes[1], "Cohort ≥2024-01-01", ai_cohort, ci_cohort),
    ):
        labels = ["AI agent configs", "GitHub Actions"]
        medians = [ai["commitsPerMonthMedian"], ci["commitsPerMonthMedian"]]
        counts = [ai["configFilesAnalyzed"], ci["configFilesAnalyzed"]]
        colors = [TEAL, GREY]
        bars = ax.bar(labels, medians, color=colors)
        ax.set_title(title)
        ax.set_ylabel("Median commits / month")
        ax.grid(axis="y", linestyle=":", alpha=0.4)
        for bar, n in zip(bars, counts):
            ax.text(
                bar.get_x() + bar.get_width() / 2,
                bar.get_height(),
                f"n={n:,}",
                ha="center",
                va="bottom",
                fontsize=9,
            )

    fig.suptitle("Age-normalized version-control rate: AI configs vs CI/CD workflows")
    fig.tight_layout()

    png_path = out_dir / "fig11-commit-rate-normalized.png"
    svg_path = out_dir / "fig11-commit-rate-normalized.svg"
    fig.savefig(png_path, dpi=200)
    fig.savefig(svg_path)
    print(f"Wrote {png_path}")
    print(f"Wrote {svg_path}")


def main() -> None:
    report_path = Path(sys.argv[1]) if len(sys.argv) > 1 else REPORT_DEFAULT
    out_dir = Path(sys.argv[2]) if len(sys.argv) > 2 else OUT_DIR_DEFAULT
    plot_figure(*load_rates(report_path), out_dir)


if __name__ == "__main__":
    main()
