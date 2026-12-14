// GET /api/desempenho: o painel de desempenho e o desempenho.json usado para gerar o próximo lote.
import { sql, json, semBanco, falha, metodo } from './_db.js';

export const REGRA = {
  dificeis_e_erradas: 0.4,
  faceis: 0.1,
  padrao_da_banca: 0.5,
  observacao: 'Temas com erro ou voto difícil recebem 40% das questões novas; temas votados fácil, 10%; os outros 50% seguem a incidência da banca no edital, priorizando temas ainda não cobertos. Questões novas nunca apagam as existentes.'
};

// Português objetivo é treino, não simulado: a próxima bateria pesa mais nos pontos fracos.
export const REGRA_OBJ = {
  dificeis_e_erradas: 0.6,
  faceis: 0.1,
  outros_temas: 0.3,
  observacao: 'Treino da Stamina, por pasta/folha (stamina_detalhe.por_tema): "dominado" = true não gera ' +
    'mais pergunta ali. "faceis" pede versão mais difícil da(s) próxima(s) pergunta(s) daquela folha e ' +
    'conferir se a folha cobre todo o assunto (pode faltar sub-tópico). "dificeis" (entendeu, mas esquece) ' +
    'e "chutei" (não entendeu, não aprendeu ainda) pesam a favor de gerar mais perguntas novas nesse ponto; ' +
    'para "chutei" a explicação da pergunta nova deve ser mais didática, não só mais repetida. Os ids em ' +
    '"excluir" (gabarito errado ou pergunta sem sentido) devem ser apagados de objetivas/<matéria>.json ao ' +
    'gerar o próximo lote — o item some do banco sozinho na próxima publicação (ferramentas/sincronizar.mjs). ' +
    'Fora isso, questões novas nunca apagam as existentes.'
};

export default async function handler(req, res) {
  if (!metodo(req, res, 'GET')) return;
  if (!sql) return semBanco(res);
  try {
    const [totais, porMateria, temas, porDia, erradas, votos, objetivas, votosObj, erradasObj, dominados] = await Promise.all([
      sql`select (select count(*) from questoes)::int                          as questoes_no_banco,
                 (select count(distinct questao_id) from respostas)::int        as questoes_respondidas,
                 count(*)::int                                                   as tentativas,
                 count(*) filter (where acertou)::int                            as certas,
                 count(*) filter (where not acertou)::int                        as erradas
          from respostas`,
      sql`select m.slug, m.nome as materia, m.curto,
                 count(distinct q.id)::int                          as total_questoes,
                 count(distinct r.questao_id)::int                  as respondidas,
                 count(r.id)::int                                   as tentativas,
                 count(r.id) filter (where r.acertou)::int          as certas,
                 count(r.id) filter (where not r.acertou)::int      as erradas
          from materias m
          left join questoes q on q.materia = m.slug
          left join respostas r on r.questao_id = q.id
          group by m.slug
          order by m.ordem`,
      sql`with t as (
            select q.materia, q.tema,
                   count(r.id)                          as tentativas,
                   count(r.id) filter (where r.acertou) as certas
            from questoes q left join respostas r on r.questao_id = q.id
            group by q.materia, q.tema),
          vv as (
            select q.materia, q.tema,
                   count(*) filter (where v.dificuldade = 'f') as facil,
                   count(*) filter (where v.dificuldade = 'd') as dificil
            from votos v join questoes q on q.id = v.questao_id
            group by q.materia, q.tema)
          select m.nome as materia, t.materia as slug, t.tema,
                 t.tentativas::int, t.certas::int, (t.tentativas - t.certas)::int as erradas,
                 coalesce(vv.facil, 0)::int as votos_facil, coalesce(vv.dificil, 0)::int as votos_dificil
          from t
          join materias m on m.slug = t.materia
          left join vv on vv.materia = t.materia and vv.tema = t.tema
          where t.tentativas > 0 or vv.materia is not null`,
      sql`select to_char(respondida_em at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') as dia,
                 count(*) filter (where acertou)::int     as certas,
                 count(*) filter (where not acertou)::int as erradas
          from respostas
          where respondida_em > now() - interval '30 days'
          group by 1 order by 1`,
      sql`select questao_id from ultimo_resultado where acertou = false order by questao_id`,
      sql`select questao_id, dificuldade, suspeito from votos order by questao_id`,
      sql`with r as (
            select o.materia, o.tema, count(r.id)::int as tentativas,
                   count(r.id) filter (where r.acertou)::int as certas,
                   count(r.id) filter (where not r.acertou)::int as erradas
            from objetivas o join respostas_obj r on r.objetiva_id = o.id
            group by o.materia, o.tema),
          v as (
            select o.materia, o.tema, count(*) filter (where v.dificuldade = 'f')::int as votos_facil,
                   count(*) filter (where v.dificuldade = 'd')::int as votos_dificil,
                   count(*) filter (where v.dificuldade = 'c')::int as votos_chutei,
                   count(*) filter (where v.excluir)::int as votos_excluir
            from votos_obj v join objetivas o on o.id = v.objetiva_id
            group by o.materia, o.tema)
          select coalesce(r.materia, v.materia) as materia, coalesce(r.tema, v.tema) as tema,
                 coalesce(r.tentativas, 0) as tentativas, coalesce(r.certas, 0) as certas, coalesce(r.erradas, 0) as erradas,
                 coalesce(v.votos_facil, 0) as votos_facil, coalesce(v.votos_dificil, 0) as votos_dificil,
                 coalesce(v.votos_chutei, 0) as votos_chutei, coalesce(v.votos_excluir, 0) as votos_excluir
          from r full join v on v.materia = r.materia and v.tema = r.tema
          where coalesce(r.tentativas, 0) > 0 or coalesce(v.votos_facil, 0) + coalesce(v.votos_dificil, 0) + coalesce(v.votos_chutei, 0) + coalesce(v.votos_excluir, 0) > 0
          order by coalesce(r.erradas, 0) + coalesce(v.votos_dificil, 0) + coalesce(v.votos_chutei, 0) desc, coalesce(r.erradas, 0) desc, 1, 2`,
      sql`select objetiva_id, dificuldade, excluir from votos_obj order by objetiva_id`,
      sql`select objetiva_id from ultimo_obj where acertou = false order by objetiva_id`,
      sql`select materia, tema from roadmap_assuntos where dominado = true order by materia, tema`
    ]);

    const temasCalc = temas.map(t => ({
      ...t,
      taxa_erro: t.tentativas ? Math.round(t.erradas / t.tentativas * 100) / 100 : 0,
      classe: (t.erradas > 0 || t.votos_dificil > t.votos_facil) ? 'dificil' : (t.votos_facil > 0 ? 'facil' : 'neutro')
    })).sort((a, b) => (b.erradas + b.votos_dificil) - (a.erradas + a.votos_dificil) || b.taxa_erro - a.taxa_erro);

    json(res, 200, {
      versao: 2,
      fonte: 'banco',
      gerado_em: new Date().toISOString(),
      regra_proximo_lote: REGRA,
      totais: totais[0],
      por_materia: porMateria,
      temas: temasCalc,
      por_dia: porDia,
      erradas_por_ultimo: erradas.map(r => r.questao_id),
      votos: {
        faceis: votos.filter(v => v.dificuldade === 'f').map(v => v.questao_id),
        dificeis: votos.filter(v => v.dificuldade === 'd').map(v => v.questao_id)
      },
      gabarito_suspeito: votos.filter(v => v.suspeito).map(v => v.questao_id),
      stamina_detalhe: {
        regra_proxima_bateria: REGRA_OBJ,
        tentativas: objetivas.reduce((s, t) => s + t.tentativas, 0),
        certas: objetivas.reduce((s, t) => s + t.certas, 0),
        por_tema: objetivas.map(t => ({
          ...t,
          dominado: dominados.some(d => d.materia === t.materia && d.tema === t.tema),
          taxa_erro: t.tentativas ? Math.round(t.erradas / t.tentativas * 100) / 100 : 0,
          classe: (t.erradas > 0 || t.votos_dificil > t.votos_facil || t.votos_chutei > 0) ? 'dificil' : (t.votos_facil > 0 ? 'facil' : 'neutro')
        })),
        temas_dominados: dominados.map(d => ({ materia: d.materia, tema: d.tema })),
        erradas_por_ultimo: erradasObj.map(r => r.objetiva_id),
        votos: {
          faceis: votosObj.filter(v => v.dificuldade === 'f').map(v => v.objetiva_id),
          dificeis: votosObj.filter(v => v.dificuldade === 'd').map(v => v.objetiva_id),
          chutei: votosObj.filter(v => v.dificuldade === 'c').map(v => v.objetiva_id)
        },
        excluir: votosObj.filter(v => v.excluir).map(v => v.objetiva_id)
      }
    });
  } catch (e) {
    falha(res, e);
  }
}
