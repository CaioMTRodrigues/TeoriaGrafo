from rdflib import BNode, Graph as RDFGraph, Namespace, OWL, RDF, RDFS
from pathlib import Path

ONTO_NS = Namespace("http://lastmileiq.org/onto#")


def _local_name(uri) -> str:
    return str(uri).split("#")[-1]


def _pt_label(g: RDFGraph, subject) -> str | None:
    for label in g.objects(subject, RDFS.label):
        if getattr(label, "language", None) == "pt":
            return str(label)
    return None


class DeliveryReasoner:

    def __init__(self, ttl_path: str):
        self.g = RDFGraph()
        self.g.parse(ttl_path, format="turtle")
        self.ns = ONTO_NS

    def get_class_hierarchy(self) -> list:
        """Percorre as classes OWL usando a API nativa do rdflib (sem SPARQL)."""
        results = []
        for cls in self.g.subjects(RDF.type, OWL.Class):
            parent = next(
                (p for p in self.g.objects(cls, RDFS.subClassOf) if not isinstance(p, BNode)),
                None,
            )
            results.append({
                "class": _local_name(cls),
                "parent": _local_name(parent) if parent is not None else None,
                "label": _pt_label(self.g, cls),
            })
        return results

    def get_object_properties(self) -> list:
        """Percorre as propriedades de objeto usando a API nativa do rdflib (sem SPARQL)."""
        results = []
        for prop in self.g.subjects(RDF.type, OWL.ObjectProperty):
            domain = next(self.g.objects(prop, RDFS.domain), None)
            range_ = next(self.g.objects(prop, RDFS.range), None)
            results.append({
                "property": _local_name(prop),
                "domain": _local_name(domain) if domain is not None else None,
                "range": _local_name(range_) if range_ is not None else None,
                "label": _pt_label(self.g, prop),
            })
        return results

    def apply_rules(self, query_params: dict, all_edges: list) -> dict:
        blocked = set()
        overrides = {}
        active_rules = []
        inferred_triples = []

        product_type   = query_params.get("product_type")
        priority       = query_params.get("priority")
        client_profile = query_params.get("client_profile")
        time_window    = query_params.get("time_window")
        weight_fn      = query_params.get("weight_function", "distance")

        if product_type == "perishable":
            for e in all_edges:
                if "refrigerated" not in e.get("tags", []):
                    blocked.add(e["id"])
            active_rules.append({
                "id": "R1", "impact": "high",
                "name": "Produto Perecível → Rota Refrigerada Obrigatória",
                "owl": ":ProdutoPerecivel requerTransporte :RotaRefrigerada",
                "description": "Arestas sem tag 'refrigerated' bloqueadas.",
                "blocked_count": len([e for e in all_edges if "refrigerated" not in e.get("tags", [])]),
            })
            inferred_triples.append(("ProdutoPerecivel", "requerTransporte", "RotaRefrigerada"))

        if priority == "express":
            weight_fn = "time"
            active_rules.append({
                "id": "R2", "impact": "medium",
                "name": "Entrega Expressa → Minimizar Tempo",
                "owl": ":EntregaExpressa otimizaPor :Tempo",
                "description": "Função de peso alterada para 'time'.",
                "blocked_count": 0,
            })
            inferred_triples.append(("EntregaExpressa", "otimizaPor", "Tempo"))

        if client_profile == "priority":
            for e in all_edges:
                if "risk_area" in e.get("tags", []) or e.get("risk", 0) > 4:
                    blocked.add(e["id"])
            active_rules.append({
                "id": "R3", "impact": "high",
                "name": "Cliente Prioritário → Evitar Área de Risco",
                "owl": ":ClientePrioritario subjectTo :RotaRisco",
                "description": "Arestas com risk > 4 ou tag 'risk_area' bloqueadas.",
                "blocked_count": len([e for e in all_edges if "risk_area" in e.get("tags", []) or e.get("risk", 0) > 4]),
            })
            inferred_triples.append(("ClientePrioritario", "subjectTo", "EvitarAreaRisco"))

        if product_type == "fragile":
            for e in all_edges:
                if "highway" in e.get("tags", []):
                    overrides[e["id"]] = overrides.get(e["id"], 1.0) * 1.8
            active_rules.append({
                "id": "R4", "impact": "medium",
                "name": "Produto Frágil → Penalizar Rodovias",
                "owl": ":ProdutoFragil evitaRota :RotaAltaVelocidade",
                "description": "Peso das arestas 'highway' multiplicado por 1.8x.",
                "blocked_count": 0,
            })
            inferred_triples.append(("ProdutoFragil", "evitaRota", "RotaAltaVelocidade"))

        if priority == "economy":
            for e in all_edges:
                if "toll_road" in e.get("tags", []):
                    overrides[e["id"]] = overrides.get(e["id"], 1.0) * 1.6
            active_rules.append({
                "id": "R5", "impact": "medium",
                "name": "Entrega Econômica → Evitar Pedágios",
                "owl": ":EntregaEconomica evitaRota :RotaPedagio",
                "description": "Peso das arestas 'toll_road' multiplicado por 1.6x.",
                "blocked_count": 0,
            })
            inferred_triples.append(("EntregaEconomica", "evitaRota", "RotaPedagio"))

        if time_window:
            for e in all_edges:
                if "restricted_hours" in e.get("tags", []):
                    blocked.add(e["id"])
            active_rules.append({
                "id": "R6", "impact": "high",
                "name": "Janela de Horário → Bloquear Rotas Restritas",
                "owl": ":Entrega temJanelaHorario true → naoUsa :RotaRestrita",
                "description": "Arestas com tag 'restricted_hours' bloqueadas.",
                "blocked_count": len([e for e in all_edges if "restricted_hours" in e.get("tags", [])]),
            })
            inferred_triples.append(("Entrega", "temJanelaHorario", "RotaRestrita bloqueada"))

        return {
            "blocked_edge_ids": list(blocked),
            "weight_overrides": overrides,
            "weight_function": weight_fn,
            "active_rules": active_rules,
            "inferred_triples": [
                {"subject": t[0], "predicate": t[1], "object": t[2]}
                for t in inferred_triples
            ],
        }