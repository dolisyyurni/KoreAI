import shutil
import sys
from pathlib import Path

from datasets import load_dataset
from optimum.onnxruntime import ORTModelForSequenceClassification, ORTQuantizer
from optimum.onnxruntime.configuration import AutoQuantizationConfig
from transformers import (AutoModelForSequenceClassification, AutoTokenizer, DataCollatorWithPadding,
                          Trainer, TrainingArguments)

BASE = "distilbert-base-multilingual-cased"
LABELS = ["safe", "porn", "gambling"]
OUT = Path("public/models/text-classifier")

tokenizer = AutoTokenizer.from_pretrained(BASE)
data = load_dataset("csv", data_files=sys.argv[1])["train"].train_test_split(test_size=0.15, seed=42)
data = data.map(lambda b: {**tokenizer(b["text"], truncation=True, max_length=256),
                           "labels": [LABELS.index(x) for x in b["label"]]},
                batched=True, remove_columns=["text", "label"])
model = AutoModelForSequenceClassification.from_pretrained(
    BASE, num_labels=3, id2label=dict(enumerate(LABELS)), label2id={l: i for i, l in enumerate(LABELS)})

trainer = Trainer(
    model=model,
    args=TrainingArguments("build/train", num_train_epochs=3, per_device_train_batch_size=16, report_to="none"),
    train_dataset=data["train"], eval_dataset=data["test"],
    data_collator=DataCollatorWithPadding(tokenizer))
trainer.train()
print(trainer.evaluate())
trainer.save_model("build/model")
tokenizer.save_pretrained("build/model")

onnx = ORTModelForSequenceClassification.from_pretrained("build/model", export=True)
onnx.save_pretrained("build/onnx")
ORTQuantizer.from_pretrained("build/onnx").quantize(
    save_dir="build/q8", quantization_config=AutoQuantizationConfig.avx2(is_static=False))

(OUT / "onnx").mkdir(parents=True, exist_ok=True)
for name in ["config.json", "tokenizer.json", "tokenizer_config.json"]:
    shutil.copy(Path("build/model") / name, OUT / name)
shutil.copy("build/q8/model_quantized.onnx", OUT / "onnx" / "model_quantized.onnx")
print("Selesai. Jalankan: npm run build")