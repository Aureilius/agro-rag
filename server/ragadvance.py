"""
RAG-система: T-Lite + ChromaDB (серверная версия)
"""

import os
import sys
import json
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM
from sentence_transformers import SentenceTransformer
import chromadb

# ==================== НАСТРОЙКИ ====================

DB_PATH = os.environ.get("CHROMA_DB_PATH", r"C:\Users\User\Downloads\agro-rag (2)\chroma_db")
COLLECTION_NAME = "agro_articles"
EMBED_MODEL = "intfloat/multilingual-e5-large"
LLM_MODEL = "t-tech/T-lite-it-1.0"

TOP_K = int(os.environ.get("TOP_K", "3"))
MAX_NEW_TOKENS = 128
TEMPERATURE = 0.3

# ==================== ИНИЦИАЛИЗАЛИЗАЦИЯ (один раз при старте) ====================

# Глобальные переменные — загружаем один раз
_model = None
_tokenizer = None
_embedder = None
_collection = None

def init_models():
    global _model, _tokenizer, _embedder, _collection
    
    if _model is not None:
        return
    
    # Исправляем кодировку для Windows
    if sys.platform == 'win32':
        import io
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')
    
    _tokenizer = AutoTokenizer.from_pretrained(LLM_MODEL)
    
    # Определяем устройство
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"[RAG] Using device: {device}")
    
    _model = AutoModelForCausalLM.from_pretrained(
        LLM_MODEL,
        torch_dtype=torch.float16 if device == "cuda" else torch.float32,
    ).to(device)
    
    _embedder = SentenceTransformer(EMBED_MODEL)
    
    client = chromadb.PersistentClient(path=DB_PATH)
    _collection = client.get_collection(COLLECTION_NAME)


# ==================== ФУНКЦИИ ====================

def retrieve(question: str, top_k: int = TOP_K):
    init_models()
    
    query_embedding = _embedder.encode([question]).tolist()
    
    results = _collection.query(
        query_embeddings=query_embedding,
        n_results=top_k,
        include=["documents", "metadatas", "distances"]
    )
    
    chunks = []
    for doc, meta, dist in zip(
        results['documents'][0],
        results['metadatas'][0],
        results['distances'][0]
    ):
        similarity = round(1 - dist, 3)
        chunks.append({
            "text": doc,
            "source": meta.get('source', 'unknown'),
            "title": meta.get('title', 'Неизвестная статья'),
            "section": meta.get('section', 'unknown'),
            "similarity": similarity
        })
    
    return chunks


def generate_answer(question: str, context_chunks: list):
    init_models()
    
    context_parts = []
    source_map = {}
    
    for i, chunk in enumerate(context_chunks, 1):
        ref_num = i
        source_map[ref_num] = {
            "num": ref_num,
            "source": chunk['source'],
            "title": chunk['title'],
            "section": chunk['section'],
            "similarity": chunk['similarity']
        }
        context_parts.append(f"[{ref_num}] {chunk['text']}")
    
    context = "\n\n".join(context_parts)
    
    system_prompt = """Ты — профессиональный агрономический ассистент.

Правила работы с источниками:
- Если в предоставленном контексте есть релевантная информация — обязательно цитируй её, указывая номер источника в квадратных скобках: [1], [2] и т.д.
- Если в контексте нет прямого ответа, но вопрос по агрономии — отвечай на основе общих профессиональных знаний. Не придумывай источники, просто дай развёрнутый ответ без ссылок [1], [2].
- Если вопрос не по агрономии — вежливо откажись.

Отвечай подробно, структурированно и по делу."""

    user_prompt = f"""Используй следующий контекст из научных статей для ответа:

{context}

Вопрос: {question}

Ответь подробно. Если цитируешь контекст — укажи номер источника [1], [2] и т.д."""

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt}
    ]
    
    text = _tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True
    )
    model_inputs = _tokenizer([text], return_tensors="pt").to(_model.device)
    
    generated_ids = _model.generate(
        **model_inputs,
        max_new_tokens=MAX_NEW_TOKENS,
        temperature=TEMPERATURE,
        top_p=0.9,
        do_sample=True,
        repetition_penalty=1.1,
        pad_token_id=_tokenizer.eos_token_id,
    )
    
    generated_ids = [
        output_ids[len(input_ids):]
        for input_ids, output_ids in zip(model_inputs.input_ids, generated_ids)
    ]
    
    answer = _tokenizer.batch_decode(generated_ids, skip_special_tokens=True)[0].strip()
    
    return answer, list(source_map.values())


# ==================== СЕРВЕРНЫЙ ИНТЕРФЕЙС ====================

def main():
    # Читаем вопрос из переменных окружения
    question = os.environ.get("QUESTION", "")
    top_k = int(os.environ.get("TOP_K", "3"))
    
    if not question:
        print(json.dumps({
            "success": False,
            "error": "No QUESTION provided in environment"
        }))
        return
    
    try:
        chunks = retrieve(question, top_k)
        
        if not chunks:
            print(json.dumps({
                "success": True,
                "answer": "Не найдено релевантной информации в базе данных.",
                "sources": []
            }))
            return
        
        answer, sources = generate_answer(question, chunks)
        
        print(json.dumps({
            "success": True,
            "answer": answer,
            "sources": sources
        }, ensure_ascii=False))
        
    except Exception as e:
        print(json.dumps({
            "success": False,
            "error": str(e)
        }))


if __name__ == "__main__":
    main()