import heapq

import networkx as nx

# Pesos da função de peso composta (distância, tempo, custo, risco).
COMPOSITE_WEIGHTS = {"distance": 0.4, "time": 0.35, "cost": 0.15, "risk": 0.10}


def _composite_maxes(edges: list) -> dict:
    """Máximos de cada dimensão, usados para normalizar o peso composto."""
    return {
        key: max(e[key] for e in edges) or 1
        for key in COMPOSITE_WEIGHTS
    }


def _edge_weight(e: dict, weight_key: str, maxes: dict) -> float:
    if weight_key == "composite":
        return sum(
            factor * (e[key] / maxes[key])
            for key, factor in COMPOSITE_WEIGHTS.items()
        )
    return e[weight_key]


def build_networkx_graph(nodes, edges, weight_key="distance", blocked_edge_ids=None, weight_overrides=None):
    """
    Constrói o grafo NetworkX com os pesos solicitados.
    blocked_edge_ids: set de edge ids a remover (restrições ontológicas)
    weight_overrides: dict {edge_id: multiplicador} para penalidades semânticas
    """
    G = nx.DiGraph()
    for n in nodes:
        G.add_node(n["id"], **n)

    maxes = _composite_maxes(edges)

    for e in edges:
        if blocked_edge_ids and e["id"] in blocked_edge_ids:
            continue
        w = _edge_weight(e, weight_key, maxes)
        if weight_overrides and e["id"] in weight_overrides:
            w = w * weight_overrides[e["id"]]
        G.add_edge(e["source"], e["target"], weight=w, **e)
        if e["bidir"]:
            G.add_edge(e["target"], e["source"], weight=w, **{**e, "id": e["id"] + "_r"})
    return G


def dijkstra_manual(graph: nx.DiGraph, source: str, target: str):
    """
    Dijkstra implementado manualmente com min-heap.
    Retorna: (caminho, custo_total, passos_intermediarios)

    passos_intermediarios: lista de dicts com:
      - step: número do passo
      - visiting: nó sendo relaxado
      - distances: snapshot do mapa de distâncias
      - previous: snapshot do mapa de predecessores
      - visited: set de nós já finalizados
      - frontier: heap atual (lista de [dist, node])
    """
    if source not in graph or target not in graph:
        return None, float("inf"), []

    dist = {n: float("inf") for n in graph.nodes}
    dist[source] = 0
    prev = {n: None for n in graph.nodes}
    visited = set()
    heap = [(0, source)]
    steps = []
    step_count = 0

    while heap:
        d, u = heapq.heappop(heap)
        if u in visited:
            continue
        visited.add(u)
        step_count += 1
        steps.append({
            "step": step_count,
            "visiting": u,
            "distances": {k: v for k, v in dist.items() if v != float("inf")},
            "previous": {k: v for k, v in prev.items() if v is not None},
            "visited": list(visited),
            "frontier": [[d2, n2] for d2, n2 in heap if n2 not in visited],
        })
        if u == target:
            break
        for v in graph.neighbors(u):
            edge_w = graph[u][v]["weight"]
            alt = dist[u] + edge_w
            if alt < dist[v]:
                dist[v] = alt
                prev[v] = u
                heapq.heappush(heap, (alt, v))

    path, cur = [], target
    while cur is not None:
        path.append(cur)
        cur = prev[cur]
    path.reverse()

    if not path or path[0] != source:
        return None, float("inf"), steps

    return path, dist[target], steps


def compute_path_metrics(graph: nx.DiGraph, path: list, edges_data: list) -> dict:
    """
    Dado um caminho (lista de node ids), calcula as 4 métricas reais
    percorrendo as arestas originais (sem o peso modificado).
    """
    edge_lookup = {}
    for e in edges_data:
        edge_lookup[(e["source"], e["target"])] = e
        if e["bidir"]:
            edge_lookup[(e["target"], e["source"])] = e

    total = {"distance": 0, "time": 0, "cost": 0, "risk": 0}
    for i in range(len(path) - 1):
        e = edge_lookup.get((path[i], path[i + 1]))
        if e:
            total["distance"] += e["distance"]
            total["time"] += e["time"]
            total["cost"] += e["cost"]
            total["risk"] = max(total["risk"], e["risk"])
    return total


def graph_analytics(G: nx.DiGraph) -> dict:
    """Métricas gerais do grafo para exibir no painel de ontologia."""
    return {
        "num_nodes": G.number_of_nodes(),
        "num_edges": G.number_of_edges(),
        "is_connected": nx.is_weakly_connected(G),
        "density": round(nx.density(G), 4),
        "degree_centrality": {
            k: round(v, 3)
            for k, v in sorted(
                nx.degree_centrality(G).items(),
                key=lambda x: -x[1],
            )[:5]
        },
        "betweenness_centrality": {
            k: round(v, 3)
            for k, v in sorted(
                nx.betweenness_centrality(G, weight="weight").items(),
                key=lambda x: -x[1],
            )[:5]
        },
    }
