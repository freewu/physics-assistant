#!/usr/bin/env python3
"""Generate lib/data/experiment_i18n_data.dart from tools/data/experiment_i18n.json.

Usage: python tools/generate_experiment_i18n.py
"""

from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "data" / "experiment_i18n.json"
DST = ROOT / "lib" / "data" / "experiment_i18n_data.dart"

LANG_ENUM = {
    "zhHant": "AppLanguage.zhHant",
    "en": "AppLanguage.en",
    "ja": "AppLanguage.ja",
    "es": "AppLanguage.es",
}
LANG_ORDER = ["zhHant", "en", "ja", "es"]


def dstr(value: str) -> str:
    """Return a Dart double-quoted string literal for value."""
    out = json.dumps(value, ensure_ascii=False)
    return out.replace("$", r"\$")


def emit_map(mapping: dict[str, str]) -> str:
    items = ", ".join(f"{dstr(k)}: {dstr(v)}" for k, v in mapping.items())
    return "{" + items + "}"


def emit_list(items: list[str]) -> str:
    return "[" + ", ".join(dstr(v) for v in items) + "]"


def main() -> None:
    payload = json.loads(SRC.read_text(encoding="utf-8"))
    strings: dict[str, dict] = payload["strings"]
    order: list[str] = payload["order"]

    lines: list[str] = [
        "// GENERATED FILE - DO NOT EDIT BY HAND.",
        "// Source: tools/data/experiment_i18n.json",
        "// Regenerate with: python tools/generate_experiment_i18n.py",
        "",
        "import '../l10n/app_language.dart';",
        "",
        "/// 单条实验在某一语言下的界面文案。",
        "class ExperimentTranslation {",
        "  const ExperimentTranslation({",
        "    required this.title,",
        "    required this.description,",
        "    this.formula,",
        "    required this.params,",
        "    required this.readouts,",
        "    required this.tags,",
        "  });",
        "",
        "  final String title;",
        "  final String description;",
        "  final String? formula;",
        "  final Map<String, String> params;",
        "  final Map<String, String> readouts;",
        "  final List<String> tags;",
        "}",
        "",
        "/// 118 组实验的多语言文案（简体中文为数据源，不在表中）。",
        "const Map<String, Map<AppLanguage, ExperimentTranslation>>",
        "    kExperimentTranslations = {",
    ]

    missing: list[str] = []
    for exp_id in order:
        by_lang = strings.get(exp_id)
        if not by_lang:
            missing.append(exp_id)
            continue
        lines.append(f"  {dstr(exp_id)}: {{")
        for lang_key in LANG_ORDER:
            entry = by_lang.get(lang_key)
            if not entry:
                continue
            parts = [
                f"title: {dstr(entry['title'])}",
                f"description: {dstr(entry['desc'])}",
            ]
            if entry.get("formula"):
                parts.append(f"formula: {dstr(entry['formula'])}")
            parts.append(f"params: {emit_map(entry['p'])}")
            parts.append(f"readouts: {emit_map(entry['r'])}")
            parts.append(f"tags: {emit_list(entry['tags'])}")
            lines.append(
                f"    {LANG_ENUM[lang_key]}: ExperimentTranslation("
                + ", ".join(parts)
                + "),"
            )
        lines.append("  },")
    lines.append("};")
    lines.append("")

    if missing:
        print(f"warning: missing translations for {missing}")

    DST.write_text("\n".join(lines), encoding="utf-8")
    print(f"wrote {DST.relative_to(ROOT)} ({DST.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
