# LastMileIQ

Plataforma acadêmica de otimização de entregas de última milha que combina
**Teoria dos Grafos** (NetworkX + Dijkstra manual) e **Ontologias OWL**
(RDFLib + SPARQL) para demonstrar que o raciocínio semântico produz rotas
mais inteligentes do que algoritmos de caminho mínimo isolados.

Projeto acadêmico para disciplina de Teoria dos Grafos — rede logística de
Recife/PE (centros de distribuição, hubs e zonas de cliente).

## Objetivo

Um algoritmo de menor caminho puro (Dijkstra) escolhe sempre a rota de
menor peso, ignorando restrições do mundo real: um produto perecível não
pode seguir por uma rota sem refrigeração, um cliente prioritário não deve
passar por área de risco, uma entrega com janela de horário não pode usar
vias com restrição. O LastMileIQ resolve isso em duas camadas:

1. **Camada de grafo** — NetworkX modela a rede como grafo direcionado
   com pesos multidimensionais (distância, tempo, custo, risco); o caminho
   mínimo é calculado por uma implementação manual de Dijkstra (heap
   binário), que também expõe os passos intermediários do algoritmo.
2. **Camada ontológica** — uma ontologia OWL (`backend/ontology/delivery.ttl`)
   carregada via RDFLib define classes (Produto, Cliente, Rota, Entrega) e
   propriedades semânticas. Um motor de regras (`reasoner.py`) traduz o
   contexto da entrega em restrições concretas sobre o grafo — bloqueio de
   arestas ou penalização de peso — antes de rodar o Dijkstra.

O frontend compara lado a lado a rota "pura" e a rota "com ontologia" para
a mesma consulta, evidenciando o ganho de decisão semântica.

## Arquitetura

```
lastmileiq/
├── backend/          # Python — FastAPI + NetworkX + RDFLib
│   ├── main.py
│   ├── graph/         # dados do grafo + engine (NetworkX, Dijkstra manual)
│   ├── ontology/       # delivery.ttl + reasoner (RDFLib, SPARQL)
│   └── models/         # schemas Pydantic
└── frontend/         # React + Vite + TypeScript + D3.js
    └── src/
        ├── api/         # cliente HTTP (axios)
        ├── components/  # GraphCanvas, ControlPanel, ResultPanel, ...
        ├── hooks/       # useGraph, useOntology
        └── types/       # tipos TypeScript espelhando os schemas do backend
```

Comunicação via REST API (`http://localhost:8000`); o frontend consome o
backend localmente em desenvolvimento (`http://localhost:5173`).

## Como rodar

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Documentação interativa (Swagger) em `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Abre em `http://localhost:5173`.

## Uso

1. Selecione origem e destino clicando nos nós do grafo (ou pelos seletores
   do painel esquerdo).
2. Configure tipo de produto, prioridade, perfil do cliente, janela de
   horário e função de peso.
3. Clique em **Calcular Rota**. Com o toggle **Ontologia** ativo, as regras
   semânticas são aplicadas antes do Dijkstra (arestas bloqueadas aparecem
   tracejadas em vermelho; a rota final em teal).
4. Use **Comparar** para ver lado a lado a rota pura (Dijkstra clássico) e
   a rota ontológica, com gráfico de barras das 4 métricas.
5. Use **Stepper** para reproduzir passo a passo a execução do Dijkstra
   (distâncias, fila de prioridade, nó sendo visitado).
6. O painel inferior mostra a hierarquia de classes OWL, as triplas RDF
   inferidas para a última consulta, as propriedades da ontologia e
   métricas de análise do grafo via NetworkX (centralidade, densidade).
7. **Cenários de Demonstração** no painel esquerdo preenchem a consulta
   automaticamente para ilustrar casos de uso específicos.

## Regras semânticas implementadas

| Regra | Condição | Efeito |
|---|---|---|
| R1 | Produto perecível | Bloqueia arestas sem tag `refrigerated` |
| R2 | Entrega expressa | Muda a função de peso para `time` |
| R3 | Cliente prioritário | Bloqueia arestas com `risk > 4` ou tag `risk_area` |
| R4 | Produto frágil | Penaliza (×1.8) arestas com tag `highway` |
| R5 | Entrega econômica | Penaliza (×1.6) arestas com tag `toll_road` |
| R6 | Janela de horário | Bloqueia arestas com tag `restricted_hours` |

A função de peso `composite` combina as quatro dimensões normalizadas:
`0.4·distância + 0.35·tempo + 0.15·custo + 0.10·risco`. O risco de uma
rota é o **máximo** entre as arestas percorridas, não a soma.

## Stack

- **Backend**: FastAPI, NetworkX, RDFLib, Pydantic
- **Frontend**: React 19, Vite, TypeScript, D3.js, Tailwind CSS 4,
  Framer Motion, Recharts
