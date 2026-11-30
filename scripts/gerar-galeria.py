#!/usr/bin/env python3
"""Gera lib/galeria.ts a partir de public/images/servicos/<slug>/meta.json.

Rode sempre que trocar as fotos do slideshow:
    python scripts/gerar-galeria.py
"""
from __future__ import annotations

import json
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
BASE = SITE / "public/images/servicos"
DESTINO = SITE / "lib/galeria.ts"

CABECALHO = '''import type { Slide } from "@/components/ServiceSlideshow";

/** Fotos por serviço: obra pronta + em execução, curadas à mão.
 *  NÃO edite na mão: rode `python scripts/gerar-galeria.py` depois de trocar as fotos. */
type Meta = { file: string; alt: string; tipo: "pronto" | "execucao" };

const META: Record<string, Meta[]> = '''


def main() -> int:
    mapa: dict[str, list[dict]] = {}
    for pasta in sorted(BASE.glob("*/meta.json")):
        slug = pasta.parent.name
        try:
            itens = json.loads(pasta.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            print(f"meta invalido em {pasta}: {exc}")
            continue
        limpos = []
        for item in itens:
            arquivo = str(item.get("file", "")).strip()
            alt = str(item.get("alt", "")).strip()
            tipo = "execucao" if item.get("tipo") == "execucao" else "pronto"
            if not arquivo or not (pasta.parent / arquivo).exists():
                print(f"faltando arquivo: {slug}/{arquivo}")
                continue
            limpos.append({"file": arquivo, "alt": alt or slug, "tipo": tipo})
        if limpos:
            mapa[slug] = limpos

    corpo = json.dumps(mapa, ensure_ascii=False, indent=2)
    DESTINO.write_text(
        CABECALHO + corpo + ';\n\n'
        'const BASE = "/images/servicos";\n\n'
        "export function galeriaDoServico(slug: string): Slide[] {\n"
        "  return (META[slug] ?? []).map((m) => ({\n"
        "    src: `${BASE}/${slug}/${m.file}`,\n"
        "    alt: m.alt,\n"
        "    tipo: m.tipo,\n"
        "  }));\n"
        "}\n",
        encoding="utf-8",
    )
    print(f"{DESTINO} com {sum(len(v) for v in mapa.values())} fotos em {len(mapa)} serviços")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
