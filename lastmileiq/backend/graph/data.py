# Dados da rede logística de última milha em Recife/PE.
# Nós: centros de distribuição, hubs e zonas de cliente.
# Arestas: pesos multidimensionais (distância, tempo, custo, risco) e tags semânticas
# usadas pelo motor de raciocínio ontológico (ontology/reasoner.py).

NODES = [
    # Centros de Distribuição
    {"id": "CD_RECIFE",   "label": "CD Recife Centro",    "short": "CD Recife",   "type": "distribution_center", "x": 480, "y": 350, "lat": -8.0631, "lng": -34.8770},
    {"id": "CD_CARUARU",  "label": "CD Caruaru",          "short": "CD Caruaru",  "type": "distribution_center", "x": 120, "y": 200, "lat": -8.2765, "lng": -35.9745},
    {"id": "CD_JABOATAO", "label": "CD Jaboatão",         "short": "CD Jabatão",  "type": "distribution_center", "x": 360, "y": 560, "lat": -8.1185, "lng": -34.9017},
    # Hubs
    {"id": "HUB_OLINDA",     "label": "Hub Olinda",           "short": "Hub Olinda",  "type": "hub", "x": 580, "y": 160, "lat": -7.9928, "lng": -34.8507},
    {"id": "HUB_PAULISTA",   "label": "Hub Paulista",         "short": "Hub Paulista","type": "hub", "x": 650, "y":  80, "lat": -7.9388, "lng": -34.8672},
    {"id": "HUB_CAMARAGIBE", "label": "Hub Camaragibe",       "short": "Hub Camara.", "type": "hub", "x": 260, "y": 310, "lat": -8.0219, "lng": -34.9771},
    {"id": "HUB_CABO",       "label": "Hub Cabo de Sto. Ag.", "short": "Hub Cabo",   "type": "hub", "x": 280, "y": 560, "lat": -8.2890, "lng": -34.9730},
    # Zonas Cliente
    {"id": "BOA_VIAGEM",     "label": "Zona Boa Viagem",    "short": "Boa Viagem",    "type": "client_zone", "x": 540, "y": 480, "lat": -8.1173, "lng": -34.8894},
    {"id": "CASA_AMARELA",   "label": "Zona Casa Amarela",  "short": "Casa Amarela",  "type": "client_zone", "x": 420, "y": 200, "lat": -8.0192, "lng": -34.9253},
    {"id": "RECIFE_ANTIGO",  "label": "Zona Recife Antigo", "short": "Recife Antigo", "type": "client_zone", "x": 560, "y": 340, "lat": -8.0631, "lng": -34.8810},
    {"id": "PRAZERES",       "label": "Zona Prazeres",      "short": "Prazeres",      "type": "client_zone", "x": 180, "y": 440, "lat": -8.1430, "lng": -35.0012},
    {"id": "NORTE_PETROLINA","label": "Zona Petrolina",     "short": "Petrolina",     "type": "client_zone", "x": 760, "y": 340, "lat": -9.3986, "lng": -40.4997},
]

EDGES = [
    {"id": "e01", "source": "CD_RECIFE",   "target": "RECIFE_ANTIGO",  "distance": 3,   "time": 12,  "cost": 18,  "risk": 2, "bidir": True,  "tags": ["urban", "restricted_hours"]},
    {"id": "e02", "source": "CD_RECIFE",   "target": "BOA_VIAGEM",     "distance": 7,   "time": 25,  "cost": 32,  "risk": 3, "bidir": True,  "tags": ["urban", "toll_road"]},
    {"id": "e03", "source": "CD_RECIFE",   "target": "HUB_OLINDA",     "distance": 9,   "time": 30,  "cost": 28,  "risk": 4, "bidir": True,  "tags": ["urban"]},
    {"id": "e04", "source": "CD_RECIFE",   "target": "CASA_AMARELA",   "distance": 8,   "time": 28,  "cost": 25,  "risk": 5, "bidir": True,  "tags": ["urban", "risk_area"]},
    {"id": "e05", "source": "CD_RECIFE",   "target": "HUB_CAMARAGIBE", "distance": 12,  "time": 35,  "cost": 38,  "risk": 6, "bidir": True,  "tags": ["urban", "risk_area"]},
    {"id": "e06", "source": "CD_CARUARU",  "target": "HUB_CAMARAGIBE", "distance": 45,  "time": 55,  "cost": 95,  "risk": 3, "bidir": True,  "tags": ["highway", "refrigerated"]},
    {"id": "e07", "source": "CD_CARUARU",  "target": "CD_RECIFE",      "distance": 130, "time": 120, "cost": 220, "risk": 2, "bidir": True,  "tags": ["highway", "refrigerated", "toll_road"]},
    {"id": "e08", "source": "CD_CARUARU",  "target": "PRAZERES",       "distance": 90,  "time": 90,  "cost": 160, "risk": 4, "bidir": True,  "tags": ["highway"]},
    {"id": "e09", "source": "CD_JABOATAO", "target": "BOA_VIAGEM",     "distance": 8,   "time": 22,  "cost": 28,  "risk": 3, "bidir": True,  "tags": ["urban", "refrigerated"]},
    {"id": "e10", "source": "CD_JABOATAO", "target": "HUB_CABO",       "distance": 20,  "time": 35,  "cost": 55,  "risk": 3, "bidir": True,  "tags": ["highway"]},
    {"id": "e11", "source": "CD_JABOATAO", "target": "PRAZERES",       "distance": 15,  "time": 30,  "cost": 42,  "risk": 5, "bidir": True,  "tags": ["urban", "risk_area"]},
    {"id": "e12", "source": "CD_JABOATAO", "target": "CD_RECIFE",      "distance": 18,  "time": 40,  "cost": 48,  "risk": 3, "bidir": True,  "tags": ["urban", "toll_road", "refrigerated"]},
    {"id": "e13", "source": "HUB_OLINDA",  "target": "HUB_PAULISTA",   "distance": 12,  "time": 20,  "cost": 30,  "risk": 2, "bidir": True,  "tags": ["urban"]},
    {"id": "e14", "source": "HUB_OLINDA",  "target": "CASA_AMARELA",   "distance": 10,  "time": 25,  "cost": 28,  "risk": 3, "bidir": True,  "tags": ["urban"]},
    {"id": "e15", "source": "HUB_OLINDA",  "target": "RECIFE_ANTIGO",  "distance": 6,   "time": 18,  "cost": 20,  "risk": 3, "bidir": True,  "tags": ["urban", "restricted_hours"]},
    {"id": "e16", "source": "HUB_CAMARAGIBE","target": "CASA_AMARELA", "distance": 8,   "time": 22,  "cost": 24,  "risk": 4, "bidir": True,  "tags": ["urban"]},
    {"id": "e17", "source": "HUB_CAMARAGIBE","target": "PRAZERES",     "distance": 22,  "time": 38,  "cost": 58,  "risk": 5, "bidir": True,  "tags": ["urban", "risk_area"]},
    {"id": "e18", "source": "HUB_CABO",    "target": "PRAZERES",       "distance": 28,  "time": 45,  "cost": 68,  "risk": 3, "bidir": True,  "tags": ["highway"]},
    {"id": "e19", "source": "HUB_CABO",    "target": "CD_RECIFE",      "distance": 40,  "time": 55,  "cost": 88,  "risk": 2, "bidir": True,  "tags": ["highway", "toll_road"]},
    {"id": "e20", "source": "CD_RECIFE",   "target": "NORTE_PETROLINA","distance": 710, "time": 480, "cost": 1200,"risk": 4, "bidir": False, "tags": ["highway", "refrigerated", "toll_road"]},
    {"id": "e21", "source": "CD_CARUARU",  "target": "NORTE_PETROLINA","distance": 580, "time": 380, "cost": 980, "risk": 3, "bidir": False, "tags": ["highway", "refrigerated"]},
]
