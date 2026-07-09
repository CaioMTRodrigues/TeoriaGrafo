# LastMileIQ — Contexto do Projeto

> Documento gerado a partir da leitura direta do código-fonte real do projeto
> (backend e frontend). Nenhuma informação abaixo foi assumida ou copiada do
> prompt original de especificação — tudo reflete o estado atual dos arquivos.

---

## 1. Visão Geral

**LastMileIQ** é uma plataforma acadêmica de otimização de entregas de
última milha para uma rede logística fictícia em Recife/PE. O projeto é
material de apoio para uma apresentação de disciplina de **Teoria dos
Grafos**, combinando duas camadas de decisão:

- **Teoria dos Grafos**: a rede logística (centros de distribuição, hubs e
  zonas de cliente) é modelada como um grafo direcionado com pesos
  multidimensionais, e o caminho mínimo é resolvido por uma implementação
  **manual** do algoritmo de Dijkstra (não a de biblioteca).
- **Ontologias OWL**: uma ontologia formal (`backend/ontology/delivery.ttl`),
  carregada via RDFLib, descreve classes de produto/cliente/rota/entrega e
  relações semânticas entre elas. Um motor de regras (`reasoner.py`)
  traduz o contexto de uma entrega (tipo de produto, prioridade, perfil do
  cliente, janela de horário) em restrições concretas sobre o grafo antes
  de rodar o Dijkstra — bloqueando arestas ou penalizando seus pesos.

**Problema que resolve**: um algoritmo de caminho mínimo puro escolhe
sempre a rota de menor peso, ignorando restrições do mundo real (um
produto perecível não pode seguir por uma rota sem refrigeração; um
cliente prioritário não deveria passar por uma área de risco). O projeto
demonstra, lado a lado, que a rota "pura" e a rota "com raciocínio
ontológico" podem divergir — e que a segunda é a decisão semanticamente
correta mesmo quando não é a de menor peso bruto.

---

## 2. Arquitetura

Portas configuradas atualmente no código: **backend `:8002`**, **frontend
`:5174`** (Vite não tem porta fixa configurada — ver seção 13 para o
detalhe de por que 5174 aparece especificamente).

```
┌────────────────────────────────────────┐          HTTP / JSON           ┌──────────────────────────────────────────────┐
│  FRONTEND — React 19 + Vite + D3        │  ─────────────────────────────▶ │  BACKEND — FastAPI                             │
│  http://localhost:5174 (ou 5173)         │  ◀───────────────────────────── │  http://localhost:8002                         │
│                                          │   CORS liberado para            │                                                │
│  src/api/client.ts (axios)               │   :5173 e :5174 (main.py)       │  main.py                                       │
│    baseURL fixo = http://localhost:8002  │                                  │   ├─ GET  /graph                              │
│                                          │                                  │   ├─ POST /route/pure                         │
│  App.tsx (estado raiz)                   │                                  │   ├─ POST /route/semantic                     │
│   ├─ useGraph()      ─┐                  │                                  │   ├─ POST /route/compare                      │
│   └─ useOntology()   ─┼─▶ api/client.ts   │                                  │   ├─ GET  /ontology/classes                   │
│                       │                  │                                  │   ├─ GET  /ontology/properties                │
│  Componentes:         │                  │                                  │   └─ GET  /  (health)                         │
│   ├─ ControlPanel      │                  │                                  │         │              │                     │
│   ├─ GraphCanvas (D3)  │                  │                                  │         ▼              ▼                     │
│   ├─ ResultPanel       │                  │                                  │  graph/engine.py   ontology/reasoner.py        │
│   ├─ CompareView       │                  │                                  │   (NetworkX +        (RDFLib, API nativa,      │
│   ├─ AlgorithmStepper  │                  │                                  │    Dijkstra manual)   motor de regras R1–R6)   │
│   └─ OntologyViewer    │                  │                                  │         │              │                     │
└────────────────────────────────────────┘                                  │         ▼              ▼                     │
                                                                              │  graph/data.py      ontology/delivery.ttl      │
                                                                              │  (NODES, EDGES)      (ontologia OWL/Turtle)    │
                                                                              └──────────────────────────────────────────────┘
```

Não há banco de dados: `NODES`/`EDGES` são listas Python em memória
(`graph/data.py`) e a ontologia é lida de um arquivo `.ttl` estático a
cada inicialização do processo.

---

## 3. Stack Técnica

### Backend — versões realmente instaladas (`pip freeze` na venv)

Declaradas em `requirements.txt` (sem versão fixada) — versão resolvida ao lado:

| Pacote | Versão instalada |
|---|---|
| fastapi | 0.139.0 |
| uvicorn (`uvicorn[standard]`) | 0.51.0 |
| networkx | 3.6.1 |
| rdflib | 7.6.0 |
| pydantic | 2.13.4 |

Dependências transitivas instaladas junto (não declaradas diretamente):

| Pacote | Versão |
|---|---|
| starlette | 1.3.1 |
| pydantic_core | 2.46.4 |
| annotated-types | 0.7.0 |
| annotated-doc | 0.0.4 |
| typing-inspection | 0.4.2 |
| typing_extensions | 4.16.0 |
| anyio | 4.14.1 |
| h11 | 0.16.0 |
| httptools | 0.8.0 |
| websockets | 16.0 |
| watchfiles | 1.2.0 |
| click | 8.4.2 |
| colorama | 0.4.6 |
| python-dotenv | 1.2.2 |
| PyYAML | 6.0.3 |
| pyparsing | 3.3.2 |
| idna | 3.18 |

### Frontend — versões realmente resolvidas em `node_modules`

`dependencies` (`package.json`):

| Pacote | Versão |
|---|---|
| react | 19.2.7 |
| react-dom | 19.2.7 |
| axios | 1.18.1 |
| d3 | 7.9.0 |
| framer-motion | 12.42.2 |
| recharts | 3.9.2 |
| lucide-react | 1.23.0 |

`devDependencies` (`package.json`):

| Pacote | Versão |
|---|---|
| typescript | 6.0.3 |
| vite | 8.1.3 |
| @vitejs/plugin-react | 6.0.3 |
| tailwindcss | 4.3.2 |
| @tailwindcss/vite | 4.3.2 |
| @types/d3 | 7.4.3 |
| @types/node | 24.13.3 |
| @types/react | 19.2.17 |
| @types/react-dom | 19.2.3 |
| autoprefixer | 10.5.2 |
| postcss | 8.5.16 |
| oxlint | 1.73.0 |

**Observação real e verificável**: `lucide-react`, `postcss` e `autoprefixer`
estão instalados mas **não têm nenhum uso** no código-fonte atual — não há
`postcss.config.js`/`tailwind.config.js` no projeto, e nenhum arquivo em
`src/` importa `lucide-react` (confirmado por busca no código). O Tailwind
é integrado exclusivamente via o plugin `@tailwindcss/vite` em
`vite.config.ts` + `@import "tailwindcss"` em `index.css`.

---

## 4. Estrutura de Pastas

```
lastmileiq/
├── README.md                    — README do projeto (visão geral, como rodar, regras semânticas)
├── PROJECT_CONTEXT.md            — este documento
├── backend/
│   ├── main.py                  — app FastAPI: CORS, instancia DeliveryReasoner, define todos os endpoints REST
│   ├── requirements.txt          — dependências Python de alto nível (sem versão fixada)
│   ├── graph/
│   │   ├── __init__.py          — vazio
│   │   ├── data.py              — dados estáticos: NODES (12 nós) e EDGES (21 arestas) de Recife/PE
│   │   └── engine.py            — build_networkx_graph, dijkstra_manual (heap manual), compute_path_metrics, graph_analytics
│   ├── models/
│   │   ├── __init__.py          — vazio
│   │   └── schemas.py           — RouteQuery, RouteResult, CompareResult (Pydantic; não usados como response_model nos endpoints)
│   └── ontology/
│       ├── __init__.py          — vazio
│       ├── delivery.ttl          — ontologia OWL em Turtle (classes, propriedades, restrições)
│       └── reasoner.py          — DeliveryReasoner: carrega o .ttl via RDFLib; get_class_hierarchy/get_object_properties (API nativa rdflib, sem SPARQL) e apply_rules (regras R1–R6)
└── frontend/
    ├── index.html                — HTML raiz do Vite; título "LastMileIQ — Otimização de Última Milha"
    ├── package.json               — scripts (dev/build/lint/preview) e dependências
    ├── package-lock.json          — lockfile npm
    ├── tsconfig.json               — tsconfig raiz (referencia app + node)
    ├── tsconfig.app.json           — config TS do código da aplicação (target ES2023, JSX react-jsx, noUnusedLocals)
    ├── tsconfig.node.json          — config TS para vite.config.ts
    ├── vite.config.ts              — plugins react() e tailwindcss() (Tailwind v4 via @tailwindcss/vite)
    ├── .oxlintrc.json               — configuração do linter Oxlint (plugins react/typescript/oxc)
    ├── .gitignore
    ├── README.md                   — README padrão do template Vite (não editado para o projeto)
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── main.tsx                — bootstrap React (StrictMode + createRoot)
        ├── App.tsx                 — componente raiz: layout, estado de view (grafo/comparar/stepper), orquestra os demais componentes
        ├── index.css                — design system: variáveis CSS, import de fontes Google, import do Tailwind, animações customizadas
        ├── api/
        │   └── client.ts            — cliente axios, baseURL fixo `http://localhost:8002`, uma função por endpoint
        ├── hooks/
        │   ├── useGraph.ts          — estado do grafo/query/resultado; chama fetchGraph e routeCompare
        │   └── useOntology.ts       — estado de classes/propriedades OWL; chama fetchClasses e fetchProperties
        ├── types/
        │   └── index.ts             — tipos TypeScript espelhando os schemas do backend
        ├── components/
        │   ├── GraphCanvas.tsx       — canvas SVG D3 (zoom/pan, formas por tipo de nó, arestas, tooltip)
        │   ├── ControlPanel.tsx      — formulário da consulta, toggle de ontologia, cenários de demonstração
        │   ├── ResultPanel.tsx       — cards de métrica, trajeto, regras ativas, triplas inferidas
        │   ├── AlgorithmStepper.tsx  — reprodução passo a passo do Dijkstra
        │   ├── OntologyViewer.tsx    — 4 abas: Classes OWL, Triplas Inferidas, Propriedades, Analytics NetworkX
        │   ├── CompareView.tsx       — split view Puro vs Ontológico + gráfico de barras (Recharts)
        │   └── AnimatedNumber.tsx    — contador animado (Framer Motion) usado nos cards de métrica
        └── assets/
            └── vite.svg              — asset padrão do template Vite; não referenciado em nenhum componente
```

---

## 5. Modelo de Dados do Grafo

Fonte exata: `backend/graph/data.py`.

### Nós (`NODES`, 12 no total)

| id | label | short | type | x | y | lat | lng |
|---|---|---|---|---|---|---|---|
| CD_RECIFE | CD Recife Centro | CD Recife | distribution_center | 480 | 350 | -8.0631 | -34.8770 |
| CD_CARUARU | CD Caruaru | CD Caruaru | distribution_center | 120 | 200 | -8.2765 | -35.9745 |
| CD_JABOATAO | CD Jaboatão | CD Jabatão | distribution_center | 360 | 560 | -8.1185 | -34.9017 |
| HUB_OLINDA | Hub Olinda | Hub Olinda | hub | 580 | 160 | -7.9928 | -34.8507 |
| HUB_PAULISTA | Hub Paulista | Hub Paulista | hub | 650 | 80 | -7.9388 | -34.8672 |
| HUB_CAMARAGIBE | Hub Camaragibe | Hub Camara. | hub | 260 | 310 | -8.0219 | -34.9771 |
| HUB_CABO | Hub Cabo de Sto. Ag. | Hub Cabo | hub | 280 | 560 | -8.2890 | -34.9730 |
| BOA_VIAGEM | Zona Boa Viagem | Boa Viagem | client_zone | 540 | 480 | -8.1173 | -34.8894 |
| CASA_AMARELA | Zona Casa Amarela | Casa Amarela | client_zone | 420 | 200 | -8.0192 | -34.9253 |
| RECIFE_ANTIGO | Zona Recife Antigo | Recife Antigo | client_zone | 560 | 340 | -8.0631 | -34.8810 |
| PRAZERES | Zona Prazeres | Prazeres | client_zone | 180 | 440 | -8.1430 | -35.0012 |
| NORTE_PETROLINA | Zona Petrolina | Petrolina | client_zone | 760 | 340 | -9.3986 | -40.4997 |

### Arestas (`EDGES`, 21 no total)

Colunas: id, source, target, distância(km), tempo(min), custo(R$), risco(0–10), bidirecional, tags.

| id | source | target | distance | time | cost | risk | bidir | tags |
|---|---|---|---|---|---|---|---|---|
| e01 | CD_RECIFE | RECIFE_ANTIGO | 3 | 12 | 18 | 2 | true | urban, restricted_hours |
| e02 | CD_RECIFE | BOA_VIAGEM | 7 | 25 | 32 | 3 | true | urban, toll_road |
| e03 | CD_RECIFE | HUB_OLINDA | 9 | 30 | 28 | 4 | true | urban |
| e04 | CD_RECIFE | CASA_AMARELA | 8 | 28 | 25 | 5 | true | urban, risk_area |
| e05 | CD_RECIFE | HUB_CAMARAGIBE | 12 | 35 | 38 | 6 | true | urban, risk_area |
| e06 | CD_CARUARU | HUB_CAMARAGIBE | 45 | 55 | 95 | 3 | true | highway, refrigerated |
| e07 | CD_CARUARU | CD_RECIFE | 130 | 120 | 220 | 2 | true | highway, refrigerated, toll_road |
| e08 | CD_CARUARU | PRAZERES | 90 | 90 | 160 | 4 | true | highway |
| e09 | CD_JABOATAO | BOA_VIAGEM | 8 | 22 | 28 | 3 | true | urban, refrigerated |
| e10 | CD_JABOATAO | HUB_CABO | 20 | 35 | 55 | 3 | true | highway |
| e11 | CD_JABOATAO | PRAZERES | 15 | 30 | 42 | 5 | true | urban, risk_area |
| e12 | CD_JABOATAO | CD_RECIFE | 18 | 40 | 48 | 3 | true | urban, toll_road, refrigerated |
| e13 | HUB_OLINDA | HUB_PAULISTA | 12 | 20 | 30 | 2 | true | urban |
| e14 | HUB_OLINDA | CASA_AMARELA | 10 | 25 | 28 | 3 | true | urban |
| e15 | HUB_OLINDA | RECIFE_ANTIGO | 6 | 18 | 20 | 3 | true | urban, restricted_hours |
| e16 | HUB_CAMARAGIBE | CASA_AMARELA | 8 | 22 | 24 | 4 | true | urban |
| e17 | HUB_CAMARAGIBE | PRAZERES | 22 | 38 | 58 | 5 | true | urban, risk_area |
| e18 | HUB_CABO | PRAZERES | 28 | 45 | 68 | 3 | true | highway |
| e19 | HUB_CABO | CD_RECIFE | 40 | 55 | 88 | 2 | true | highway, toll_road |
| e20 | CD_RECIFE | NORTE_PETROLINA | 710 | 480 | 1200 | 4 | **false** | highway, refrigerated, toll_road |
| e21 | CD_CARUARU | NORTE_PETROLINA | 580 | 380 | 980 | 3 | **false** | highway, refrigerated |

Apenas `e20` e `e21` são unidirecionais (rota exclusiva para
`NORTE_PETROLINA`, sem volta modelada); as demais 19 são bidirecionais —
em `graph/engine.py`, cada aresta bidirecional gera duas arestas no
`nx.DiGraph` (uma em cada sentido, a de volta com id `<id>_r`).

---

## 6. Ontologia OWL

### Conteúdo completo de `backend/ontology/delivery.ttl`

```turtle
@prefix :    <http://lastmileiq.org/onto#> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs:<http://www.w3.org/2000/01/rdf-schema#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

# ─── Ontologia ────────────────────────────────────────────────────
<http://lastmileiq.org/onto> a owl:Ontology ;
    rdfs:label "LastMileIQ Delivery Ontology"@pt ;
    rdfs:comment "Ontologia para otimização semântica de entregas de última milha"@pt .

# ─── Classes: Entrega ──────────────────────────────────────────────
:Entrega a owl:Class ; rdfs:label "Entrega"@pt .
:EntregaExpressa  a owl:Class ; rdfs:subClassOf :Entrega ; rdfs:label "Entrega Expressa"@pt .
:EntregaPadrao    a owl:Class ; rdfs:subClassOf :Entrega ; rdfs:label "Entrega Padrão"@pt .
:EntregaEconomica a owl:Class ; rdfs:subClassOf :Entrega ; rdfs:label "Entrega Econômica"@pt .

# ─── Classes: Produto ──────────────────────────────────────────────
:Produto          a owl:Class ; rdfs:label "Produto"@pt .
:ProdutoPerecivel a owl:Class ; rdfs:subClassOf :Produto ; rdfs:label "Produto Perecível"@pt .
:ProdutoFragil    a owl:Class ; rdfs:subClassOf :Produto ; rdfs:label "Produto Frágil"@pt .
:ProdutoVolumouso a owl:Class ; rdfs:subClassOf :Produto ; rdfs:label "Produto Volumoso"@pt .
:ProdutoPadrao    a owl:Class ; rdfs:subClassOf :Produto ; rdfs:label "Produto Padrão"@pt .

# ─── Classes: Cliente ──────────────────────────────────────────────
:Cliente           a owl:Class ; rdfs:label "Cliente"@pt .
:ClientePrioritario a owl:Class ; rdfs:subClassOf :Cliente ; rdfs:label "Cliente Prioritário"@pt .
:ClientePadrao      a owl:Class ; rdfs:subClassOf :Cliente ; rdfs:label "Cliente Padrão"@pt .
:ClienteEconomico   a owl:Class ; rdfs:subClassOf :Cliente ; rdfs:label "Cliente Econômico"@pt .

# ─── Classes: Rota ─────────────────────────────────────────────────
:Rota              a owl:Class ; rdfs:label "Rota"@pt .
:RotaRefrigerada   a owl:Class ; rdfs:subClassOf :Rota ; rdfs:label "Rota Refrigerada"@pt .
:RotaRestrita      a owl:Class ; rdfs:subClassOf :Rota ; rdfs:label "Rota com Restrição de Horário"@pt .
:RotaRisco         a owl:Class ; rdfs:subClassOf :Rota ; rdfs:label "Rota em Área de Risco"@pt .
:RotaPedagio       a owl:Class ; rdfs:subClassOf :Rota ; rdfs:label "Rota com Pedágio"@pt .

# ─── Propriedades de Objeto ────────────────────────────────────────
:requerTransporte a owl:ObjectProperty ;
    rdfs:domain :ProdutoPerecivel ; rdfs:range :RotaRefrigerada ;
    rdfs:label "requer transporte"@pt .

:subjectTo a owl:ObjectProperty ;
    rdfs:domain :ClientePrioritario ; rdfs:range :RotaRisco ;
    rdfs:label "sujeito a restrição"@pt .

:otimizaPor a owl:ObjectProperty ;
    rdfs:domain :Entrega ; rdfs:range owl:Thing ;
    rdfs:label "otimiza por"@pt .

:evitaRota a owl:ObjectProperty ;
    rdfs:domain :Produto ; rdfs:range :Rota ;
    rdfs:label "evita rota"@pt .

:temJanelaHorario a owl:DatatypeProperty ;
    rdfs:domain :Entrega ; rdfs:range xsd:boolean ;
    rdfs:label "tem janela de horário"@pt .

# ─── Indivíduos e Restrições ───────────────────────────────────────
:ProdutoPerecivel rdfs:subClassOf [
    a owl:Restriction ;
    owl:onProperty :requerTransporte ;
    owl:allValuesFrom :RotaRefrigerada
] .

:ClientePrioritario rdfs:subClassOf [
    a owl:Restriction ;
    owl:onProperty :subjectTo ;
    owl:allValuesFrom :RotaRisco
] .

:EntregaExpressa rdfs:subClassOf [
    a owl:Restriction ;
    owl:onProperty :otimizaPor ;
    owl:hasValue "tempo"
] .

:EntregaEconomica rdfs:subClassOf [
    a owl:Restriction ;
    owl:onProperty :evitaRota ;
    owl:allValuesFrom :RotaPedagio
] .
```

### Classes (18, confirmado via `GET /ontology/classes`)

| Classe | Superclasse | Label (pt) |
|---|---|---|
| Entrega | — | Entrega |
| EntregaExpressa | Entrega | Entrega Expressa |
| EntregaPadrao | Entrega | Entrega Padrão |
| EntregaEconomica | Entrega | Entrega Econômica |
| Produto | — | Produto |
| ProdutoPerecivel | Produto | Produto Perecível |
| ProdutoFragil | Produto | Produto Frágil |
| ProdutoVolumouso | Produto | Produto Volumoso |
| ProdutoPadrao | Produto | Produto Padrão |
| Cliente | — | Cliente |
| ClientePrioritario | Cliente | Cliente Prioritário |
| ClientePadrao | Cliente | Cliente Padrão |
| ClienteEconomico | Cliente | Cliente Econômico |
| Rota | — | Rota |
| RotaRefrigerada | Rota | Rota Refrigerada |
| RotaRestrita | Rota | Rota com Restrição de Horário |
| RotaRisco | Rota | Rota em Área de Risco |
| RotaPedagio | Rota | Rota com Pedágio |

### Propriedades de Objeto (4 — `temJanelaHorario` é `owl:DatatypeProperty`, não entra nesta lista)

| Propriedade | Domain | Range | Label (pt) |
|---|---|---|---|
| requerTransporte | ProdutoPerecivel | RotaRefrigerada | requer transporte |
| subjectTo | ClientePrioritario | RotaRisco | sujeito a restrição |
| otimizaPor | Entrega | Thing (owl:Thing) | otimiza por |
| evitaRota | Produto | Rota | evita rota |

### Regras semânticas (`DeliveryReasoner.apply_rules`, `backend/ontology/reasoner.py`)

| ID | Impacto | Condição (código) | Efeito exato |
|---|---|---|---|
| R1 | high | `product_type == "perishable"` | Bloqueia toda aresta cujo `tags` **não** contenha `"refrigerated"` |
| R2 | medium | `priority == "express"` | Sobrescreve `weight_fn = "time"` (a função de peso escolhida pelo usuário é ignorada) |
| R3 | high | `client_profile == "priority"` | Bloqueia toda aresta com `"risk_area"` em `tags` **ou** `risk > 4` |
| R4 | medium | `product_type == "fragile"` | Multiplica o peso de toda aresta com `"highway"` em `tags` por **1.8** (`weight_overrides`) |
| R5 | medium | `priority == "economy"` | Multiplica o peso de toda aresta com `"toll_road"` em `tags` por **1.6** (`weight_overrides`) |
| R6 | high | `time_window` é truthy (não `None`/vazio) | Bloqueia toda aresta com `"restricted_hours"` em `tags` |

Cada regra ativa gera também uma tripla RDF inferida (`inferred_triples`),
retornada pela API como `{subject, predicate, object}`, por exemplo
`("ProdutoPerecivel", "requerTransporte", "RotaRefrigerada")` para R1.

As regras **não são mutuamente exclusivas**: uma mesma consulta pode
ativar várias ao mesmo tempo (ex.: produto perecível + cliente
prioritário ativa R1 e R3 simultaneamente), e os bloqueios se acumulam
via união de conjuntos (`blocked.add(...)`). Isso pode resultar em nenhum
caminho válido (ver seção 12).

Multiplicadores de `weight_overrides` também se acumulam
multiplicativamente se mais de uma regra afetar a mesma aresta
(`overrides[id] = overrides.get(id, 1.0) * fator`).

---

## 7. Algoritmo Dijkstra

Implementação manual em `backend/graph/engine.py`, função `dijkstra_manual(graph, source, target)`.

**Estrutura do heap**: uma lista Python usada como min-heap via o módulo
`heapq`, com tuplas `(distância_acumulada, node_id)`. Python compara
tuplas lexicograficamente, então o heap ordena naturalmente pela
distância. Empates de distância caem para comparação do `node_id`
(string), o que é um efeito colateral do uso de tuplas, não uma regra de
desempate intencional documentada no código.

**Fluxo**:
1. Se `source` ou `target` não existem no grafo, retorna `(None, inf, [])` imediatamente.
2. `dist` é inicializado com `inf` para todos os nós, exceto `dist[source] = 0`.
3. `prev` é inicializado com `None` para todos os nós (para reconstrução do caminho).
4. `visited` é um `set()` vazio.
5. Laço principal (`while heap`): faz `heapq.heappop` para pegar o nó de
   menor distância acumulada. Se já está em `visited`, descarta (lazy
   deletion — o heap pode conter entradas obsoletas de um nó já
   finalizado com uma distância maior).
6. Ao processar um nó `u` não visitado, ele é adicionado a `visited` e um
   **snapshot do passo** é gravado em `steps` (ver estrutura abaixo).
7. Se `u == target`, o laço é interrompido (`break`) **imediatamente após
   gravar o passo**, sem relaxar os vizinhos do próprio `target` — ou
   seja, o algoritmo para assim que o destino é *finalizado*, não quando
   é apenas descoberto.
8. Caso contrário, relaxa cada vizinho `v` de `u` via `graph.neighbors(u)`:
   calcula `alt = dist[u] + peso_da_aresta`; se `alt < dist[v]`, atualiza
   `dist[v]`, `prev[v] = u` e empurra `(alt, v)` no heap.
9. Ao final, o caminho é reconstruído percorrendo `prev` do `target` até o
   `source` e invertendo a lista. Se o primeiro nó reconstruído não for o
   `source` (ou seja, `target` era inalcançável), retorna `(None, inf, steps)`
   — mas ainda retorna os `steps` já coletados até aquele ponto.

**Estrutura de cada passo capturado** (`steps: list[dict]`):

```python
{
  "step": <int, contador incremental a partir de 1>,
  "visiting": <str, id do nó sendo finalizado neste passo>,
  "distances": {<id>: <dist>, ...},   # apenas nós com distância finita até aqui
  "previous":  {<id>: <id_predecessor>, ...},  # apenas nós com predecessor definido
  "visited":   [<id>, ...],           # todos os nós finalizados até aqui, nesta ordem
  "frontier":  [[<dist>, <id>], ...], # cópia do heap restante, excluindo nós já visitados
}
```

**Retorno da função**: uma tupla `(path, cost, steps)`, onde:
- `path`: `list[str]` com os ids dos nós do `source` ao `target` (inclusive), ou `None` se não há caminho.
- `cost`: `float`, igual a `dist[target]` (`float('inf')` se inalcançável).
- `steps`: sempre uma lista (mesmo em caso de falha, contém os passos processados até a interrupção).

**`compute_path_metrics(graph, path, edges_data)`** recalcula as 4
métricas reais (distância, tempo, custo somados; risco = **máximo**, não
soma) percorrendo o `path` sobre os dados **originais** das arestas
(`edges_data`), não sobre os pesos eventualmente modificados pela
ontologia — isso garante que as métricas exibidas reflitam a realidade
física da rota, independentemente de qual função de peso foi usada para
escolhê-la.

---

## 8. Endpoints da API

Fonte: `backend/main.py`. Nenhum endpoint declara `response_model`
Pydantic — todos retornam `dict`s Python simples serializados pelo
FastAPI, sem validação de schema na saída (os schemas `RouteResult`/
`CompareResult` em `models/schemas.py` existem mas não são referenciados
em nenhuma assinatura de endpoint).

### `GET /graph`
Sem parâmetros. Retorna:
```json
{ "nodes": [...12 nós...], "edges": [...21 arestas...] }
```
(exatamente as listas `NODES`/`EDGES` de `graph/data.py`, sem transformação)

### `POST /route/pure`
Body (`RouteQuery`):
```json
{
  "origin": "str",
  "destination": "str",
  "product_type": "str",
  "priority": "str",
  "client_profile": "str",
  "weight_function": "str",
  "time_window": {"start": 6, "end": 22}  // opcional, default null
}
```
Constrói o grafo **sem nenhuma restrição ontológica**, usando
`weight_function` diretamente como chave de peso. Resposta em caso de
sucesso:
```json
{
  "path": ["..."],
  "total_weight": 0.0,
  "metrics": {"distance": 0, "time": 0, "cost": 0, "risk": 0},
  "algorithm_steps": [...],
  "blocked_edges": [],
  "active_rules": [],
  "inferred_triples": [],
  "semantic_reasons": ["Nenhuma restrição ontológica aplicada."],
  "weight_overrides": {}
}
```
Se não houver caminho: `{"error": "Sem caminho disponível"}` (único campo).

### `POST /route/semantic`
Mesmo body de `/route/pure`. Primeiro chama
`reasoner.apply_rules(query.dict(), EDGES)`, obtendo arestas bloqueadas,
multiplicadores de peso e a função de peso (possivelmente sobrescrita por
R2). Constrói o grafo já filtrado/penalizado e roda o Dijkstra. Sucesso:
```json
{
  "path": ["..."],
  "total_weight": 0.0,
  "metrics": {"distance": 0, "time": 0, "cost": 0, "risk": 0},
  "algorithm_steps": [...],
  "blocked_edges": ["e04", "..."],
  "weight_overrides": {"e06": 1.8},
  "active_rules": [{"id": "R1", "impact": "high", "name": "...", "owl": "...", "description": "...", "blocked_count": 0}],
  "inferred_triples": [{"subject": "...", "predicate": "...", "object": "..."}],
  "semantic_reasons": ["... descrições das regras ativas ..."]
}
```
Se não houver caminho válido após as restrições:
```json
{
  "error": "Sem caminho válido após restrições ontológicas",
  "blocked_edges": [...],
  "active_rules": [...],
  "inferred_triples": [...]
}
```
(nota: este objeto de erro **não tem** `path`/`metrics`/`algorithm_steps`, diferente do sucesso)

### `POST /route/compare`
Mesmo body. Chama internamente `route_pure(query)` e `route_semantic(query)`
como funções Python diretas (não HTTP), constrói um grafo sem restrições
apenas para `graph_analytics`, e calcula `diff` por métrica:
```python
diff[k] = round(semantic["metrics"][k] - pure["metrics"][k], 2)  # k in distance/time/cost/risk
```
usando `.get(..., {})` / `.get(k, 0)`, então em caso de erro em uma das
rotas o diff usa `0` para os campos ausentes. Resposta:
```json
{
  "pure": { ...RouteResult ou {"error": "..."}... },
  "semantic": { ...RouteResult ou {"error": "..."}... },
  "diff": {"distance": 0.0, "time": 0.0, "cost": 0.0, "risk": 0.0},
  "analytics": {
    "num_nodes": 12, "num_edges": 40, "is_connected": true, "density": 0.0,
    "degree_centrality": {"<id>": 0.0, "...": "...(top 5)"},
    "betweenness_centrality": {"<id>": 0.0, "...": "...(top 5)"}
  }
}
```
(`num_edges` no grafo sem restrições é 40, não 21 — porque
`build_networkx_graph` duplica cada aresta bidirecional em duas arestas
direcionadas: 19 bidirecionais × 2 + 2 unidirecionais × 1 = 40)

### `GET /ontology/classes`
Sem parâmetros. Retorna `list[{"class": str, "parent": str|null, "label": str|null}]`
via `DeliveryReasoner.get_class_hierarchy()`.

### `GET /ontology/properties`
Sem parâmetros. Retorna `list[{"property": str, "domain": str|null, "range": str|null, "label": str|null}]`
via `DeliveryReasoner.get_object_properties()`.

### `GET /`
Health check: `{"status": "ok", "project": "LastMileIQ"}`.

**CORS**: `allow_origins=["http://localhost:5173", "http://localhost:5174"]`,
`allow_methods=["*"]`, `allow_headers=["*"]`.

---

## 9. Componentes do Frontend

| Componente | Renderiza | Props / Estado | Endpoints consumidos |
|---|---|---|---|
| **App.tsx** | Layout raiz: header (título + botões Grafo/Comparar/Stepper), `ControlPanel` à esquerda, `GraphCanvas`/`CompareView` no centro, `ResultPanel` à direita, `AlgorithmStepper`/`OntologyViewer` no painel inferior colapsável | Estado: `showOntology`, `viewMode` ('graph'\|'compare'), `showStepper`, `bottomCollapsed`, `stepperStep`. Consome `useGraph()` e `useOntology()` | Nenhum diretamente — via hooks |
| **GraphCanvas.tsx** | SVG do grafo: retângulo para `distribution_center`, hexágono para `hub`, círculo para `client_zone`; arestas como `<line>`; tooltip; zoom/pan via `d3.zoom` | Props: `graph`, `origin`, `destination`, `onNodeClick`, `pathPure`, `pathSemantic`, `blockedEdgeIds`, `activeStepNode`, `visitedNodes`, `compact`, `accentLabel`. Estado local: `tooltip` | Nenhum (puramente apresentacional) |
| **ControlPanel.tsx** | Formulário da consulta (origem/destino agrupados por tipo via `<optgroup>`, tipo de produto, prioridade, perfil, janela de horário, função de peso), toggle "Raciocínio Ontológico", botão "Calcular Rota", lista de 4 cenários de demonstração | Props: `graph`, `query`, `onChange`, `onCalculate`, `onSelectScenario`, `calculating`, `showOntology`, `onToggleOntology`. Sem estado próprio (deriva `nodeGroups`/`canCalculate` do props) | Nenhum |
| **ResultPanel.tsx** | 4 cards de métrica (sempre visíveis, com `"--"` quando não há resultado), trajeto, regras ontológicas ativas, triplas RDF inferidas (estas duas últimas só se `showOntology`) | Props: `result`, `nodeById`, `showOntology`, `loading`. Sem estado próprio | Nenhum |
| **AlgorithmStepper.tsx** | Passo atual do Dijkstra (nó visitado, distâncias atuais, fila de prioridade), controles Anterior/Play/Próximo/Velocidade | Props: `steps`, `nodeById`, `onStepChange`, `onClose`. Estado: `index`, `playing`, `speed` (com `setInterval` para autoplay) | Nenhum |
| **OntologyViewer.tsx** | 4 abas: árvore de Classes OWL (com indicação visual das classes ativas na query atual), tabela de Triplas Inferidas, tabela de Propriedades, métricas de Analytics NetworkX | Props: `classes`, `properties`, `inferredTriples`, `analytics`, `query`. Estado: `tab` | Nenhum diretamente (dados vêm via props de `App`) |
| **CompareView.tsx** | Dois `GraphCanvas` lado a lado (rota pura à esquerda, rota ontológica à direita) com métricas sobrepostas, selo "VS" central, `BarChart` (Recharts) comparando as 4 métricas | Props: `graph`, `result`, `origin`, `destination` | Nenhum |
| **AnimatedNumber.tsx** | Número com contagem animada (Framer Motion `animate` de 0 até `value`) | Props: `value`, `decimals` | Nenhum |
| **useGraph.ts** (hook) | — | Estado: `graph`, `loadingGraph`, `query`, `result`, `calculating`, `error`. `selectNode()` implementa a lógica de clique-para-selecionar origem/destino | `GET /graph` (`fetchGraph`, no mount) e `POST /route/compare` (`routeCompare`, via `calculate()`) |
| **useOntology.ts** (hook) | — | Estado: `classes`, `properties`, `loading` | `GET /ontology/classes` e `GET /ontology/properties` (em paralelo, via `Promise.all`, no mount) |
| **api/client.ts** | — | Exporta `fetchGraph`, `fetchClasses`, `fetchProperties`, `routePure`, `routeSemantic`, `routeCompare` | Define chamadas para todos os 6 endpoints do backend, mas **`routePure` e `routeSemantic` não são chamados em nenhum lugar do código atual** — apenas `routeCompare` é usado (a UI sempre pede a comparação completa e escolhe qual metade exibir no cliente, via `showOntology`) |

---

## 10. Design System

Fonte: `frontend/src/index.css`.

### Cores (hex exatos, definidas como variáveis CSS em `:root`)

| Variável | Hex | Uso |
|---|---|---|
| `--bg-base` | `#07101F` | fundo geral da página / canvas do grafo |
| `--bg-panel` | `#0D1B2F` | fundo dos painéis (header, control panel, result panel) |
| `--bg-card` | `#102038` | fundo de cards e inputs |
| `--border` | `#1C3454` | bordas padrão |
| `--border-bright` | `#244268` | bordas em destaque/hover |
| `--blue` | `#4F8EFF` | centros de distribuição, rota "pura", elementos primários |
| `--teal` | `#00C9A7` | hubs, rota "ontológica", toggle ativo |
| `--amber` | `#FFB347` | avisos, nó ativo no stepper, ícone de risco |
| `--red` | `#FF6B6B` | erros, arestas bloqueadas |
| `--purple` | `#9B7CF4` | expressões OWL no texto |
| `--text-primary` | `#C8D8F0` | texto principal |
| `--text-secondary` | `#7B96B2` | texto secundário/labels |
| `--text-muted` | `#3D5470` | texto desabilitado/placeholder |

### Fontes (Google Fonts, importadas via `@import url(...)`)

- `--font-display`: **Space Grotesk** (400/500/600/700) — títulos, classe `.display`
- `--font-mono`: **JetBrains Mono** (400/500) — classes `.mono`/`.metric`/`.node-id`
- `--font-body`: **Inter** (400/500) — corpo do texto (`body`)

### Classes CSS customizadas definidas em `index.css`

| Classe | Efeito | Usada no código? |
|---|---|---|
| `.display` | aplica `--font-display` | Sim (títulos em vários componentes) |
| `.mono` / `.metric` / `.node-id` | aplica `--font-mono` | `.mono` e `.metric` sim; **`.node-id` não é usada em nenhum componente** |
| `.edge-blocked` (+ keyframe `dash-flow`) | traço tracejado animado | **Não usada** — `GraphCanvas.tsx` usa `.edge-flow` para arestas bloqueadas, não `.edge-blocked` |
| `.pulse-dot` (+ keyframe `pulse-dot`) | pulso de opacidade/escala; tem `transform-box: fill-box; transform-origin: center` (correção de bug — ver seção 11) | Sim — anel do nó ativo no stepper, ponto ativo na árvore de classes OWL |
| `.edge-flow` (+ keyframe `flow-path`) | traço tracejado com deslocamento animado (efeito de fluxo) | Sim — arestas bloqueadas e caminho semântico no `GraphCanvas` |
| `.node-glow` (+ keyframe `glow-ring`) | pulso de opacidade | Sim — anel tracejado ao redor do nó de origem/destino selecionado |

Tailwind CSS 4 é usado para utilitários de layout (`flex`, `grid`,
`gap-*`, `rounded`, `p-*`, etc.); as cores/fontes do design system **não**
estão integradas ao tema do Tailwind (nenhum `@theme` em `index.css`) —
são aplicadas via `style={{ color: 'var(--...)' }}` inline em JSX.

---

## 11. Bugs Corrigidos

### 1. Anel de destaque do stepper se desprendia do nó (CSS `transform` em SVG)
- **Causa**: a classe `.pulse-dot` animava `transform: scale(...)` em um
  `<circle>` SVG. Para elementos SVG, o valor inicial de `transform-box` faz
  o `transform-origin` (padrão `50% 50%`) resolver contra o viewport do
  `<svg>` inteiro, não contra a caixa delimitadora do próprio elemento —
  então o círculo "inflava" a partir do canto do SVG, aparecendo deslocado
  e com tamanho errado durante a animação.
- **Correção**: adicionado `transform-box: fill-box; transform-origin: center;`
  à classe `.pulse-dot` em `index.css`. Confirmado visualmente antes/depois
  via captura de tela em navegador headless.

### 2. `TypeError` em `/ontology/classes` e `/ontology/properties` (incompatibilidade `rdflib`/`pyparsing`)
- **Causa**: `DeliveryReasoner.get_class_hierarchy()` e
  `get_object_properties()` usavam `rdflib.plugins.sparql.prepareQuery`
  com strings SPARQL; a versão de `pyparsing` instalada (3.3.2) é
  incompatível com o parser SPARQL da versão de `rdflib` instalada
  (7.6.0), causando `TypeError` em runtime.
- **Correção**: os dois métodos foram reescritos para usar apenas a API
  de grafo nativa do rdflib (`g.subjects()`, `g.objects()` com
  `RDF.type`/`RDFS.subClassOf`/`RDFS.domain`/`RDFS.range`/`RDFS.label`),
  sem nenhuma string SPARQL. `apply_rules()` nunca usou SPARQL e não foi
  alterado. Confirmado com `curl` retornando `200 OK` e os dados
  esperados em ambos os endpoints após a correção.

### 3. Aviso de build: ordem de `@import` em `index.css`
- **Causa**: `@import "tailwindcss";` estava antes do `@import url(...)`
  das fontes do Google — regras `@import` devem preceder todas as outras
  regras CSS (exceto `@charset`/`@layer`), e o Tailwind gera regras CSS
  internas que quebram essa ordem.
- **Correção**: o `@import` das fontes foi movido para antes do `@import
  "tailwindcss"`. Confirmado com `npm run build` sem mais avisos.

---

## 12. Estado Atual

### Funcionando (verificado neste projeto)
- Todos os 7 endpoints do backend (`/`, `/graph`, `/route/pure`,
  `/route/semantic`, `/route/compare`, `/ontology/classes`,
  `/ontology/properties`) respondem `200 OK` com o servidor rodando na
  porta `8002` (verificado por `curl` direto nesta sessão).
- `npm run build` (que roda `tsc -b && vite build`) completa sem erros
  de tipo e sem warnings de CSS.
- Fluxo completo do usuário (seleção de nós, cálculo de rota, alternância
  Puro/Ontológico, modo Comparar, Stepper do Dijkstra, abas do
  `OntologyViewer`) foi verificado em navegador headless (Playwright) em
  uma sessão anterior de desenvolvimento, contra o backend rodando na
  porta `8001` — a porta mudou para `8002` desde então; a reverificação
  nesta sessão cobriu apenas os endpoints do backend via `curl`, **não**
  repetiu a verificação end-to-end do frontend na porta atual.

### Limitações e pendências conhecidas (reais, não hipotéticas)
- **Sem testes automatizados**: não existe nenhum arquivo de teste
  (`test_*.py`, `*.test.ts`, `*.spec.ts`) em nenhuma parte do repositório.
- **URL do backend fixa no código**: `frontend/src/api/client.ts` tem
  `baseURL: 'http://localhost:8002'` hardcoded — não há variável de
  ambiente; mudar a porta do backend exige editar este arquivo.
- **CORS restrito a dois hosts de desenvolvimento**: `main.py` só libera
  `http://localhost:5173` e `http://localhost:5174`; qualquer outra
  origem (produção, outra porta) será bloqueada pelo navegador.
  **Frontend em `5174`/`5173`, backend em `8002`**, exatamente porque
  o código atual está configurado assim (não é uma limitação, é o estado
  atual documentado).
- **Sem persistência**: `NODES`/`EDGES` são listas Python em memória; a
  ontologia é lida do `.ttl` a cada start do processo. Nenhum dado é
  gravado em disco.
- **`RouteResult`/`CompareResult` (Pydantic) não são aplicados como
  `response_model`**: os endpoints retornam `dict`s livres, então o
  FastAPI não valida nem documenta o schema de resposta no Swagger com
  esses modelos — o Swagger (`/docs`) mostrará o retorno como schema
  genérico, não tipado.
- **CSS morta**: classes `.edge-blocked` e `.node-id` definidas em
  `index.css` sem nenhum uso no código React atual (ver seção 10).
- **Dependências instaladas sem uso**: `lucide-react`, `postcss`,
  `autoprefixer` no `package.json` sem nenhuma importação/configuração
  correspondente no projeto.
- **Endpoints não usados pelo frontend**: `/route/pure` e
  `/route/semantic` funcionam via `curl`/Swagger mas não são chamados
  pela UI atual (que usa somente `/route/compare` e deriva as duas
  metades do resultado no cliente).
- **Cenário "🌡️ Vacina Urgente" validado**: produto perecível + prioridade
  expressa + cliente prioritário ativa simultaneamente as regras R1 e R3,
  que juntas bloqueiam quase todas as arestas entre `CD_RECIFE` e
  `BOA_VIAGEM`. Isso chegou a resultar em `"error": "Sem caminho válido
  após restrições ontológicas"` até a aresta `e12` (`CD_JABOATAO ↔
  CD_RECIFE`) receber a tag `refrigerated` em `graph/data.py` (ver seção
  5). Com a correção, o caminho semântico real encontrado é
  **CD_RECIFE → CD_JABOATAO → BOA_VIAGEM**, testado e confirmado via
  `POST /route/compare` na porta `8002`.

---

## 13. Como Rodar

Ambiente: Windows, portas configuradas atualmente no código —
**backend `8002`**, **frontend `5174`** (CORS também libera `5173`, então
rodar o Vite na porta padrão funciona igualmente).

### Backend

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8002
```

Verificação rápida:
```powershell
curl http://localhost:8002/
curl http://localhost:8002/graph
```
Swagger interativo em `http://localhost:8002/docs`.

**Problema conhecido: `--reload` trava neste ambiente Windows.** Foi
observado repetidas vezes que, ao editar um arquivo Python com o servidor
rodando via `uvicorn main:app --reload`, o log mostra
`WatchFiles detected changes in '...'. Reloading...` mas o processo
worker antigo **nunca é substituído** — nenhuma nova linha `Started
server process [...]`/`Application startup complete` aparece depois do
aviso, e a API continua respondendo com o código/dados **antigos**. A
causa aparente é que o mecanismo de reload do uvicorn depende de
`multiprocessing.spawn`, que nesta configuração (processo em background
via shell, sem um terminal interativo real) não consegue encerrar o
worker antigo nem subir um novo.

Sintoma para reconhecer o problema: depois de uma mudança em `.py`, uma
chamada à API não reflete a mudança mesmo com `WatchFiles detected
changes` no log.

**Forma correta de reiniciar quando isso acontece** — matar o processo
manualmente (reloader **e** o worker filho) e subir de novo, **sem**
`--reload`:

```powershell
# 1. Descobrir o PID que está de fato escutando a porta
Get-NetTCPConnection -LocalPort 8002 | Select-Object -ExpandProperty OwningProcess -Unique

# 2. Esse PID costuma ser o processo reloader; ele tem um processo filho
#    (worker real) — descubra e mate os dois
Get-CimInstance Win32_Process -Filter "ParentProcessId=<PID_DO_RELOADER>" | Select-Object ProcessId,CommandLine
Stop-Process -Id <PID_DO_WORKER_FILHO> -Force
Stop-Process -Id <PID_DO_RELOADER> -Force

# 3. Confirmar que a porta está livre antes de subir de novo
curl http://localhost:8002/   # deve falhar/timeout

# 4. Subir sem --reload
uvicorn main:app --port 8002
```

Rodar sem `--reload` significa que **qualquer** alteração em `.py`
exige repetir esse ciclo manual de matar-e-subir para valer — não há
recarregamento automático nesta configuração de ambiente.

### Frontend

```powershell
cd frontend
npm install
npm run dev -- --port 5174
```

Se a flag `--port 5174` for omitida, o Vite tentará a porta padrão
`5173` (que também está liberada no CORS do backend). O
`frontend/src/api/client.ts` aponta para `http://localhost:8002`
independente da porta em que o próprio frontend rodar — **o backend
precisa necessariamente estar na porta 8002** para a aplicação
funcionar, já que essa URL está fixa no código (não há fallback nem
variável de ambiente).

Abrir `http://localhost:5174` (ou a porta que o Vite reportar) no navegador.
