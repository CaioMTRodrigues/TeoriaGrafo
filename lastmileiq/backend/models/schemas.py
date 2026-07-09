from typing import Optional, List, Dict, Any

from pydantic import BaseModel


class RouteQuery(BaseModel):
    origin: str
    destination: str
    product_type: str       # perishable | fragile | bulky | standard
    priority: str            # express | standard | economy
    client_profile: str      # priority | standard | budget
    weight_function: str     # distance | time | cost | composite
    time_window: Optional[Dict[str, int]] = None  # {start: 6, end: 22}


class RouteResult(BaseModel):
    path: List[str]
    total_weight: float
    metrics: Dict[str, float]
    semantic_reasons: List[str]
    blocked_edges: List[str]
    weight_overrides: Dict[str, float]
    active_rules: List[Dict[str, Any]]
    inferred_triples: List[Dict[str, str]]
    algorithm_steps: List[Dict[str, Any]]


class CompareResult(BaseModel):
    pure: RouteResult
    semantic: RouteResult
    diff: Dict[str, float]
    analytics: Dict[str, Any]
