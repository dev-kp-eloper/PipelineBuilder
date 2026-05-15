from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Dict, List, Optional, Set, Tuple

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get('/')
def read_root():
    return {'Ping': 'Pong'}

class PipelinePayload(BaseModel):
    nodes: List[Dict[str, Any]] = []
    edges: List[Dict[str, Any]] = []


def _extract_node_ids(nodes: List[Dict[str, Any]]) -> List[str]:
    ids: Set[str] = set()
    for n in nodes or []:
        node_id = n.get('id')
        if isinstance(node_id, str):
            ids.add(node_id)
    return list(ids)


def _is_dag_kahn(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> bool:
    # Kahn's algorithm for cycle detection in a directed graph.
    node_ids = _extract_node_ids(nodes)
    all_nodes: Set[str] = set(node_ids)

    adjacency: Dict[str, List[str]] = {nid: [] for nid in all_nodes}
    in_degree: Dict[str, int] = {nid: 0 for nid in all_nodes}

    for e in edges or []:
        source = e.get('source')
        target = e.get('target')
        if not isinstance(source, str) or not isinstance(target, str):
            continue

        all_nodes.add(source)
        all_nodes.add(target)
        if source not in adjacency:
            adjacency[source] = []
        if target not in adjacency:
            adjacency[target] = []
        if target not in in_degree:
            in_degree[target] = 0
        if source not in in_degree:
            in_degree[source] = in_degree.get(source, 0)

        adjacency[source].append(target)
        in_degree[target] = in_degree.get(target, 0) + 1

    # Initialize missing nodes (for cases where edges introduced new ids)
    for nid in all_nodes:
        adjacency.setdefault(nid, [])
        in_degree.setdefault(nid, 0)

    queue: List[str] = [nid for nid in all_nodes if in_degree.get(nid, 0) == 0]
    visited = 0

    while queue:
        current = queue.pop()
        visited += 1
        for nxt in adjacency.get(current, []):
            in_degree[nxt] -= 1
            if in_degree[nxt] == 0:
                queue.append(nxt)

    return visited == len(all_nodes)


@app.post('/pipelines/parse')
def parse_pipeline(payload: PipelinePayload):
    unique_node_ids = _extract_node_ids(payload.nodes)
    num_nodes = len(unique_node_ids)
    num_edges = len(payload.edges or [])
    is_dag = _is_dag_kahn(payload.nodes, payload.edges)

    return {
        'num_nodes': num_nodes,
        'num_edges': num_edges,
        'is_dag': is_dag,
    }
