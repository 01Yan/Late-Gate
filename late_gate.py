"""A one-head, one-query illustration of Late-Gate with synthetic inputs.

Run with Python 3.9+. No model, dataset or external packages are required.
"""

from math import exp, fsum, isfinite, log
from typing import Optional, Sequence


def attention_row(
    logits: Sequence[float],
    gates: Sequence[float],
    *,
    layer: int,
    query: int,
    backtrack: Optional[int],
    first_gated_layer: int = 24,
) -> list[float]:
    """Return causal attention probabilities for one zero-indexed query.

    The paper's MLP maps contextual hidden states to one gate per key.
    Here the caller supplies those values so the effect of the bias can
    be inspected independently. The marker position is also supplied.
    """
    n = len(logits)
    if not n or len(gates) != n:
        raise ValueError("Provide one gate per key in a nonempty row.")
    if not 0 <= query < n or (backtrack is not None and not 0 <= backtrack < n):
        raise ValueError("Query and marker positions must index the row.")
    if layer < 0 or first_gated_layer < 0:
        raise ValueError("Layer indices must be nonnegative.")
    if any(not isfinite(value) for value in logits):
        raise ValueError("Supply finite logits before causal masking.")
    if any(not 0 <= gate <= 1 for gate in gates):
        raise ValueError("Gate values must be in [0, 1].")

    editing = backtrack is not None and query > backtrack
    # Causal visibility and the gate are independent. Future keys stay hidden.
    visible = list(logits[:query + 1])
    if editing and layer >= first_gated_layer:
        visible = [
            score + log(max(gates[k], 1e-6)) for k, score in enumerate(visible)
        ]

    # A stable softmax over the visible keys renormalizes the whole row.
    peak = max(visible)
    weights = [exp(score - peak) for score in visible]
    total = fsum(weights)
    return [weight / total for weight in weights] + [0.0] * (n - len(visible))


def example() -> None:
    # Each string stands for one illustrative position, not actual tokenization.
    keys = ["estimates", "hopeless", "this", "[BACKTRACK]", "Please", "Friday"]
    scores = [log(weight) for weight in (20, 50, 5, 10, 15, 10)]
    gates = [1.0, 0.10, 1.0, 1.0, 1.0, 1.0]
    marker = keys.index("[BACKTRACK]")
    print("Attention to 'hopeless' with fixed example logits and gates")
    print(f"{'Query':<14} {'Layer 23':>10} {'Layer 24':>10}")
    for q in (2, 3, 4, 5):
        early, late = [
            attention_row(scores, gates, query=q, layer=layer, backtrack=marker)[1]
            for layer in (23, 24)
        ]
        print(f"{keys[q]:<14} {early:>10.1%} {late:>10.1%}")


if __name__ == "__main__":
    example()
