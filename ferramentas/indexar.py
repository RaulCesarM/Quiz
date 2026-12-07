"""Valida o banco de questões e reconstrói questoes/indice.json.

Uso:  python ferramentas/indexar.py            (a partir da pasta do projeto)

Regras checadas (as mesmas da skill simulado-prf):
- cada arquivo de matéria é uma lista de itens com id único, tema, enunciado, gabarito C/E
  e explicação com as quatro partes (porque, fundamento, pegadinha, dica);
- o prefixo do id bate com a matéria;
- mostra a proporção de Certo/Errado por matéria (alvo: 45% a 55% de C).
O script nunca apaga nem reescreve itens: só lê os arquivos e escreve o índice.
"""
import json
import sys
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PASTA = RAIZ / "questoes"

# Ordem das abas, nomes e bloco do edital PRF 2021 (Cebraspe).
MATERIAS = [
    ("transito", "tra", "Legislação de Trânsito", "Trânsito", "II"),
    ("portugues", "por", "Língua Portuguesa", "Português", "I"),
    ("constitucional", "con", "Direito Constitucional", "Constitucional", "III"),
    ("administrativo", "adm", "Direito Administrativo", "Administrativo", "III"),
    ("penal", "pen", "Direito Penal", "Penal", "III"),
    ("processo-penal", "ppe", "Direito Processual Penal", "Processo Penal", "III"),
    ("leg-especial", "lep", "Legislação Especial", "Leg. Especial", "III"),
    ("direitos-humanos", "dhu", "Direitos Humanos", "Dir. Humanos", "III"),
    ("etica", "eti", "Ética e Cidadania", "Ética", "I"),
    ("informatica", "inf", "Informática", "Informática", "I"),
    ("raciocinio", "rlm", "Raciocínio Lógico-Matemático", "Raciocínio", "I"),
    ("fisica", "fis", "Física", "Física", "I"),
    ("geopolitica", "geo", "Geopolítica", "Geopolítica", "I"),
    ("ingles", "ing", "Língua Inglesa", "Inglês", "I"),
]
PARTES = ("porque", "fundamento", "pegadinha", "dica")


def main() -> int:
    erros, materias, vistos = [], [], set()
    for slug, prefixo, nome, curto, bloco in MATERIAS:
        arq = PASTA / f"{slug}.json"
        if not arq.exists():
            continue
        try:
            itens = json.loads(arq.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            erros.append(f"{arq.name}: JSON inválido ({e})")
            continue
        temas, certos = {}, 0
        for i, q in enumerate(itens):
            onde = f"{arq.name}[{i}] {q.get('id', '?')}"
            qid = q.get("id", "")
            if not qid.startswith(prefixo + "-"):
                erros.append(f"{onde}: id deve começar com '{prefixo}-'")
            if qid in vistos:
                erros.append(f"{onde}: id repetido")
            vistos.add(qid)
            for campo in ("tema", "enunciado", "gabarito", "explicacao"):
                if not q.get(campo):
                    erros.append(f"{onde}: falta '{campo}'")
            if q.get("gabarito") not in ("C", "E"):
                erros.append(f"{onde}: gabarito deve ser C ou E")
            exp = q.get("explicacao") or {}
            for p in PARTES:
                if not exp.get(p):
                    erros.append(f"{onde}: explicação sem '{p}'")
            temas[q.get("tema", "?")] = temas.get(q.get("tema", "?"), 0) + 1
            certos += q.get("gabarito") == "C"
        total = len(itens)
        pc = round(100 * certos / total) if total else 0
        print(f"{nome:32} {total:4} itens  C {pc:3}%  temas {len(temas)}")
        materias.append({
            "slug": slug, "prefixo": prefixo, "nome": nome, "curto": curto, "bloco": bloco,
            "arquivo": arq.name, "total": total,
            "temas": dict(sorted(temas.items(), key=lambda kv: -kv[1])),
        })
    if erros:
        print("\nProblemas encontrados:")
        for e in erros:
            print(" -", e)
        return 1
    indice = {"versao": 1, "atualizado_em": date.today().isoformat(), "materias": materias}
    (PASTA / "indice.json").write_text(json.dumps(indice, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\nindice.json atualizado: {sum(m['total'] for m in materias)} itens em {len(materias)} matérias.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
