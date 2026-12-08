"""Acrescenta um lote novo ao banco sem apagar nada.

Uso:  python ferramentas/acrescentar.py novos/transito.json [novos/penal.json ...]
      python ferramentas/acrescentar.py novos/objetivas/portugues.json

O nome do arquivo indica a matéria (questoes/<mesmo nome>.json). Um lote de questões
objetivas (itens com "alternativas") vai para objetivas/<mesmo nome>.json. Itens cujo
id já existe são recusados: o script só acrescenta no fim do arquivo. Depois, rode
ferramentas/indexar.py para validar e atualizar o índice das questões Certo/Errado.
"""
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def acrescentar(caminho: Path) -> None:
    novos = json.loads(caminho.read_text(encoding="utf-8"))
    objetiva = bool(novos) and "alternativas" in novos[0]
    destino = RAIZ / ("objetivas" if objetiva else "questoes") / caminho.name
    atuais = json.loads(destino.read_text(encoding="utf-8")) if destino.exists() else []
    ids = {q["id"] for q in atuais}
    repetidos = [q["id"] for q in novos if q["id"] in ids]
    if repetidos:
        raise SystemExit(f"{caminho.name}: ids já existem no banco, nada foi gravado: {', '.join(repetidos)}")
    if objetiva:
        destino.write_text(json.dumps(atuais + novos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    else:
        linhas = [json.dumps(q, ensure_ascii=False) for q in atuais + novos]
        destino.write_text("[\n" + ",\n".join(linhas) + "\n]\n", encoding="utf-8")
    print(f"{destino.name}: +{len(novos)} itens (total {len(atuais) + len(novos)})")


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        acrescentar(Path(arg))
