from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from graph.data import NODES, EDGES
from graph.engine import (
    build_networkx_graph, dijkstra_manual,
    compute_path_metrics, graph_analytics,
)
from models.schemas import RouteQuery
from ontology.reasoner import DeliveryReasoner

app = FastAPI(title="LastMileIQ API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_methods=["*"],
    allow_headers=["*"],
)

reasoner = DeliveryReasoner(str(Path(__file__).parent / "ontology" / "delivery.ttl"))


# ── Endpoints ────────────────────────────────────────────────────────

@app.get("/graph")
def get_graph():
    """Retorna nós e arestas para o frontend renderizar o grafo."""
    return {"nodes": NODES, "edges": EDGES}


@app.post("/route/pure")
def route_pure(query: RouteQuery):
    """
    Rota usando Dijkstra puro no grafo sem restrições ontológicas.
    Usa a função de peso escolhida pelo usuário.
    """
    G = build_networkx_graph(NODES, EDGES, weight_key=query.weight_function)
    path, cost, steps = dijkstra_manual(G, query.origin, query.destination)
    if not path:
        return {"error": "Sem caminho disponível"}
    metrics = compute_path_metrics(G, path, EDGES)
    return {
        "path": path,
        "total_weight": cost,
        "metrics": metrics,
        "algorithm_steps": steps,
        "blocked_edges": [],
        "active_rules": [],
        "inferred_triples": [],
        "semantic_reasons": ["Nenhuma restrição ontológica aplicada."],
        "weight_overrides": {},
    }


@app.post("/route/semantic")
def route_semantic(query: RouteQuery):
    """
    Rota com raciocínio ontológico via RDFLib.
    Aplica regras semânticas antes de rodar Dijkstra.
    """
    onto_result = reasoner.apply_rules(query.dict(), EDGES)
    blocked = set(onto_result["blocked_edge_ids"])
    overrides = onto_result["weight_overrides"]
    weight_fn = onto_result["weight_function"]

    G = build_networkx_graph(NODES, EDGES, weight_key=weight_fn,
                              blocked_edge_ids=blocked, weight_overrides=overrides)
    path, cost, steps = dijkstra_manual(G, query.origin, query.destination)
    if not path:
        return {
            "error": "Sem caminho válido após restrições ontológicas",
            "blocked_edges": list(blocked),
            "active_rules": onto_result["active_rules"],
            "inferred_triples": onto_result["inferred_triples"],
        }
    metrics = compute_path_metrics(build_networkx_graph(NODES, EDGES), path, EDGES)

    return {
        "path": path,
        "total_weight": cost,
        "metrics": metrics,
        "algorithm_steps": steps,
        "blocked_edges": list(blocked),
        "weight_overrides": overrides,
        "active_rules": onto_result["active_rules"],
        "inferred_triples": onto_result["inferred_triples"],
        "semantic_reasons": [r["description"] for r in onto_result["active_rules"]],
    }


@app.post("/route/compare")
def route_compare(query: RouteQuery):
    """
    Calcula as duas rotas (pura e semântica) e retorna o comparativo.
    Também retorna analytics do grafo via NetworkX.
    """
    pure = route_pure(query)
    semantic = route_semantic(query)
    G = build_networkx_graph(NODES, EDGES)

    diff = {}
    for k in ["distance", "time", "cost", "risk"]:
        diff[k] = round(
            semantic.get("metrics", {}).get(k, 0) - pure.get("metrics", {}).get(k, 0), 2
        )
    return {
        "pure": pure,
        "semantic": semantic,
        "diff": diff,
        "analytics": graph_analytics(G),
    }


@app.get("/ontology/classes")
def get_classes():
    """Hierarquia de classes OWL via SPARQL no RDFLib."""
    return reasoner.get_class_hierarchy()


@app.get("/ontology/properties")
def get_properties():
    """Propriedades de objeto da ontologia."""
    return reasoner.get_object_properties()


@app.get("/")
def health():
    return {"status": "ok", "project": "LastMileIQ"}
