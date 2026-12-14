# Late-Gate

**[See but Don't Say: Layer-Asymmetric Attention Gating for LLM Safety Editing](https://01yan.github.io/Late-Gate/)**

Hongyu Yan and Ming Jin · Virginia Tech · Accepted at AAAI 2027, Main Track

How can a language model use an unsafe draft to understand what needs changing without repeating it? Late-Gate keeps the draft accessible to early layers. During a rewrite, it reduces attention to selected tokens in later layers.

[Interactive example](https://01yan.github.io/Late-Gate/#demo) · [Method](https://01yan.github.io/Late-Gate/#method) · [Results](https://01yan.github.io/Late-Gate/#results) · [Citation](#citation)

![Late-Gate diagram showing the connection from the layer 23 gate MLP to edit queries in layers 24–33](docs/late-gate.png)

## Run the example

Use Python 3.9 or later. The example needs only the standard library.

```sh
python3 late_gate.py
python3 -m unittest -v
```

[`attention_row`](late_gate.py) implements the additive log bias for one query and one attention head. The model in the paper predicts a gate for each key from its hidden state. This example supplies the gates and logits directly to make the calculation easy to check.

1. Keep the causal mask at every layer.
2. Leave the scores unchanged before layer 24 and for queries up to and including `[BACKTRACK]`.
3. For a later query at layer 24 or above, add `log(max(g[k], 1e-6))` to each visible key's logit and apply softmax.

For the example query *Please*, the flagged key starts with 50 out of 100 units of unnormalized weight. A gate of 0.10 reduces that weight to 5. The other keys keep their combined weight of 50, so the new share is 5/55, or **9.1%**. The same inputs at layer 23 give **50%**.

The numbers above are synthetic. They illustrate attention normalization and do not measure leakage. The [paper results](https://01yan.github.io/Late-Gate/#results) use a separate evaluation of generated text.

## Scope

This repository is a teaching example of the inference-time mechanism. It includes a single-row calculation, tests and the project page. It omits training, model weights, data preparation, generation and scoring pipelines. It cannot reproduce the paper's experimental tables or generate rewrites.

## Citation

```bibtex
@inproceedings{yan2027lategate,
  title = {See but Don't Say: Layer-Asymmetric Attention Gating for {LLM} Safety Editing},
  author = {Yan, Hongyu and Jin, Ming},
  booktitle = {Proceedings of the AAAI Conference on Artificial Intelligence},
  year = {2027}
}
```
