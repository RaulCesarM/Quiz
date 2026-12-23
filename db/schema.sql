-- Simulado PRF: estrutura do banco (Postgres).
-- Rode uma única vez no SQL Editor do banco (Neon), depois de criá-lo pela Vercel.
-- Pode rodar de novo sem medo: nada é apagado (IF NOT EXISTS / ON CONFLICT DO NOTHING).

create table if not exists materias (
  slug     text primary key,
  prefixo  text not null unique,
  nome     text not null,
  curto    text not null,
  bloco    text not null,
  ordem    int  not null
);

insert into materias (slug, prefixo, nome, curto, bloco, ordem) values
  ('transito',         'tra', 'Legislação de Trânsito',       'Trânsito',       'II',  1),
  ('portugues',        'por', 'Língua Portuguesa',            'Português',      'I',   2),
  ('constitucional',   'con', 'Direito Constitucional',       'Constitucional', 'III', 3),
  ('administrativo',   'adm', 'Direito Administrativo',       'Administrativo', 'III', 4),
  ('penal',            'pen', 'Direito Penal',                'Penal',          'III', 5),
  ('processo-penal',   'ppe', 'Direito Processual Penal',     'Processo Penal', 'III', 6),
  ('leg-especial',     'lep', 'Legislação Especial',          'Leg. Especial',  'III', 7),
  ('direitos-humanos', 'dhu', 'Direitos Humanos',             'Dir. Humanos',   'III', 8),
  ('etica',            'eti', 'Ética e Cidadania',            'Ética',          'I',   9),
  ('informatica',      'inf', 'Informática',                  'Informática',    'I',  10),
  ('raciocinio',       'rlm', 'Raciocínio Lógico-Matemático', 'Raciocínio',     'I',  11),
  ('fisica',           'fis', 'Física',                       'Física',         'I',  12),
  ('geopolitica',      'geo', 'Geopolítica',                  'Geopolítica',    'I',  13),
  ('ingles',           'ing', 'Língua Inglesa',               'Inglês',         'I',  14),
  ('espanhol',         'esp', 'Língua Espanhola',             'Espanhol',       'I',  15),
  ('historia',         'hpr', 'História da PRF',              'História',       'I',  16),
  ('ferrovias',        'fer', 'Ferrovias',                    'Ferrovias',      'II', 17),
  ('hidrovias',        'hid', 'Hidrovias',                    'Hidrovias',      'II', 18)
on conflict (slug) do nothing;

-- Banco de questões: só acrescenta. A API não tem rota para alterar nem apagar.
create table if not exists questoes (
  id         text primary key,
  materia    text not null references materias(slug),
  tema       text not null,
  ref        text,
  texto      text,
  enunciado  text not null,
  gabarito   char(1) not null check (gabarito in ('C', 'E')),
  mecanica   text,
  explicacao jsonb not null,
  lote       int  not null default 1,
  origem     text,
  criada_em  timestamptz not null default now()
);
create index if not exists questoes_materia_idx on questoes (materia);

-- Cada vez que você responde um item, uma linha nova.
create table if not exists respostas (
  id            bigserial primary key,
  questao_id    text not null references questoes(id),
  resposta      char(1) not null check (resposta in ('C', 'E')),
  acertou       boolean not null,
  respondida_em timestamptz not null default now()
);
create index if not exists respostas_questao_idx on respostas (questao_id, respondida_em desc);
create index if not exists respostas_data_idx on respostas (respondida_em);

-- Voto de dificuldade e marca de gabarito suspeito: um registro por questão.
create table if not exists votos (
  questao_id    text primary key references questoes(id),
  dificuldade   char(1) check (dificuldade in ('f', 'd')),
  suspeito      boolean not null default false,
  atualizado_em timestamptz not null default now()
);

-- Último resultado de cada questão (usado na ordem das rodadas e na aba Meus erros).
create or replace view ultimo_resultado as
select distinct on (questao_id) questao_id, acertou, respondida_em
from respostas
order by questao_id, respondida_em desc;

-- Português objetivo: questões de múltipla escolha, separadas do Certo/Errado.
create table if not exists objetivas (
  id           text primary key,
  materia      text not null default 'portugues',
  tema         text not null,
  enunciado    text not null,
  alternativas jsonb not null,
  gabarito     char(1) not null check (gabarito in ('A', 'B', 'C', 'D', 'E')),
  explicacao   jsonb not null,
  lote         int  not null default 1,
  criada_em    timestamptz not null default now()
);
create index if not exists objetivas_tema_idx on objetivas (tema);

create table if not exists respostas_obj (
  id            bigserial primary key,
  objetiva_id   text not null references objetivas(id),
  resposta      char(1) not null check (resposta in ('A', 'B', 'C', 'D', 'E')),
  acertou       boolean not null,
  respondida_em timestamptz not null default now()
);
create index if not exists respostas_obj_idx on respostas_obj (objetiva_id, respondida_em desc);

-- Último resultado de cada questão objetiva.
create or replace view ultimo_obj as
select distinct on (objetiva_id) objetiva_id, acertou, respondida_em
from respostas_obj
order by objetiva_id, respondida_em desc;

-- Voto de qualidade da pergunta das objetivas (Stamina): um registro por questão.
-- "suspeito" é campo antigo, mantido mas não usado mais (nunca apagamos coluna).
create table if not exists votos_obj (
  objetiva_id   text primary key references objetivas(id),
  dificuldade   char(1) check (dificuldade in ('f', 'd')),
  suspeito      boolean not null default false,
  atualizado_em timestamptz not null default now()
);
-- Migração (2026-12-14): voto de 3 posições — 👍 Curti (g), ❤️ Amei (a), 👎 Não curti (n).
-- "Não curti" é o sinal para o Claude apagar o item do arquivo e substituir por uma pergunta nova
-- no próximo lote (ver GET /api/desempenho). Reaproveita a coluna "dificuldade" (campo antigo de
-- Fácil/Difícil, nunca renomeado — não apagamos nem renomeamos coluna). Idempotente: pode rodar de novo sem medo.
-- Limpa valores de esquemas antigos (f/d de Fácil/Difícil, c de Chutei) que não existem mais e que
-- travariam a constraint nova em bancos que já tinham votos — vira "sem voto" (não dá pra migrar
-- Fácil/Difícil pra Curti/Não-curti com segurança, é um conceito diferente).
update votos_obj set dificuldade = null where dificuldade not in ('g', 'a', 'n');
alter table votos_obj drop constraint if exists votos_obj_dificuldade_check;
alter table votos_obj add constraint votos_obj_dificuldade_check check (dificuldade in ('g', 'a', 'n'));

-- Simulados no modo prova: cada entrega vira um registro, com os itens e a resposta dada (C, E ou B = em branco).
-- O roadmap e o desempenho saem daqui. As respostas C/E também entram em "respostas", como antes.
create table if not exists simulados (
  id         bigserial primary key,
  tipo       text not null check (tipo in ('completa', 'bloco', 'materia', 'erros')),
  alvo       text,
  itens      int  not null,
  certas     int  not null,
  erradas    int  not null,
  brancos    int  not null,
  duracao_s  int,
  criado_em  timestamptz not null default now()
);
create index if not exists simulados_data_idx on simulados (criado_em desc);

create table if not exists simulado_itens (
  simulado_id bigint not null references simulados(id) on delete cascade,
  ordem       int    not null,
  questao_id  text   not null references questoes(id),
  resposta    char(1) not null check (resposta in ('C', 'E', 'B')),
  acertou     boolean,
  primary key (simulado_id, ordem)
);
create index if not exists simulado_itens_questao_idx on simulado_itens (questao_id);

-- Roadmap pessoal por assunto. Assuntos padrão vêm dos arquivos; esta tabela guarda
-- domínio e assuntos acrescentados pela pessoa usuária.
create table if not exists roadmap_assuntos (
  materia       text not null references materias(slug),
  tema          text not null,
  grupo         text not null default '',
  dominado      boolean not null default false,
  personalizado boolean not null default false,
  atualizado_em timestamptz not null default now(),
  primary key (materia, tema)
);
create index if not exists roadmap_assuntos_materia_idx on roadmap_assuntos (materia, grupo);

-- Imagens coladas pelo usuário numa pasta da Stamina (materia + tema, onde "tema" é o id do nó da
-- taxonomia — TAXONOMIA_<SIGLA> no index.html — e não necessariamente o "tema" das questões em si).
-- Dentro da pasta, cada imagem vira um arquivo com nome próprio; clicar no nome mostra a imagem em vez da
-- pergunta de treino (ver ST_IMG em renderStamina()). Guardada em base64 (texto), não em bytea: mais
-- simples de ler/escrever pela API da Neon serverless, e o volume aqui é baixo.
-- Histórico (2026-12-17): essa tabela se chamava "wiki_imagens" na primeira versão, quando a ideia era
-- mostrar as imagens numa aba Wiki separada; a Wiki foi removida e as imagens passaram a viver dentro da
-- própria árvore de pastas da Stamina, então a tabela foi renomeada e ganhou a coluna "nome".
create table if not exists imagens_tema (
  id         bigserial primary key,
  materia    text not null references materias(slug),
  tema       text not null,
  nome       text not null default '',
  mime       text not null,
  dados      text not null,
  criada_em  timestamptz not null default now()
);
create index if not exists imagens_tema_tema_idx on imagens_tema (materia, tema, criada_em desc);
