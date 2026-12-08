"""Procura, num lote novo, itens parecidos demais com os que já existem.

Uso:  python ferramentas/repetidos.py novos/transito.json [novos/penal.json ...]
      python ferramentas/repetidos.py novos/objetivas/portugues.json

Compara cada enunciado novo com os da mesma matéria em questoes/ (ou, num lote de
questões objetivas, com os de objetivas/) e com os outros itens do próprio lote. Aponta pares com sobreposição de palavras
(Jaccard) a partir de 0,6 ou semelhança de texto a partir de 0,8.
Troque os itens apontados antes de rodar acrescentar.py, mantendo o gabarito
para não desequilibrar a proporção de Certo e Errado. Cálculos com os mesmos
passos, mas números diferentes, podem ficar.
"""
import json
import re
import sys
from difflib import SequenceMatcher
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def norm(s: str) -> str:
    return re.sub(r"[^\wà-ú ]", " ", s.lower())


def palavras(s: str) -> set:
    return {w for w in norm(s).split() if len(w) > 3}


def parecidos(a: str, b: str) -> float:
    pa, pb = palavras(a), palavras(b)
    jac = len(pa & pb) / len(pa | pb) if pa | pb else 0
    seq = SequenceMatcher(None, norm(a), norm(b)).ratio()
    return jac if jac >= 0.6 else (seq if seq >= 0.8 else 0)


def checar(caminho: Path) -> int:
    novos = json.loads(caminho.read_text(encoding="utf-8"))
    objetiva = bool(novos) and "alternativas" in novos[0]
    destino = RAIZ / ("objetivas" if objetiva else "questoes") / caminho.name
    atuais = json.loads(destino.read_text(encoding="utf-8")) if destino.exists() else []
    achados = 0
    for i, q in enumerate(novos):
        candidatos = atuais + novos[i + 1:]
        for v in candidatos:
            s = parecidos(q["enunciado"], v["enunciado"])
            if s:
                achados += 1
                print(f"{q['id']} ~ {v['id']} ({s:.2f})\n   novo: {q['enunciado'][:110]}\n   já:   {v['enunciado'][:110]}")
    if objetiva:
        letras = {l: sum(q["gabarito"] == l for q in novos) for l in "ABCDE" if any(q["gabarito"] == l for q in novos)}
        print(f"{caminho.name}: {len(novos)} questões objetivas, {achados} possíveis repetições, gabaritos {letras}")
    else:
        c = sum(q["gabarito"] == "C" for q in novos)
        print(f"{caminho.name}: {len(novos)} itens, {achados} possíveis repetições, {round(100 * c / max(len(novos), 1))}% Certo")
    return achados


if __name__ == "__main__":
    total = sum(checar(Path(a)) for a in sys.argv[1:])
    sys.exit(1 if total else 0)
