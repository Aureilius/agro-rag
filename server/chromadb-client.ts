/**
 * ChromaDB Client with Python Integration
 * 
 * Клиент для работы с ChromaDB через Python скрипты (ragadvance.py).
 * Используется в server/routers.ts для поиска релевантных чанков и генерации ответов.
 */

import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import type { ChatSource } from "../drizzle/schema";

interface PythonResponse {
  success: boolean;
  answer?: string;
  sources?: ChatSource[];
  error?: string;
}

/**
 * Вызвать Python скрипт для выполнения RAG запроса
 * 
 * @param question - Вопрос пользователя
 * @param topK - Количество результатов (по умолчанию 3)
 * @returns Объект с ответом и источниками
 */
export async function queryRAG(
  question: string,
  topK: number = 3
): Promise<{ answer: string; sources: ChatSource[] }> {
  return new Promise((resolve, reject) => {
    try {
      const pythonScriptPath = path.resolve(__dirname, "ragadvance.py");
      
      console.log(`[RAG] Executing Python script for question: "${question.substring(0, 50)}..."`);
      
      // Запускаем Python скрипт
      const python = spawn("python", [pythonScriptPath], {
        cwd: path.join(__dirname),
        env: {
          ...process.env,
          QUESTION: question,
          TOP_K: topK.toString(),
          OUTPUT_FORMAT: "json",
        },
      });

      let stdout = "";
      let stderr = "";

      python.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      python.stderr.on("data", (data) => {
        stderr += data.toString();
        console.error(`[RAG] Python stderr: ${data}`);
      });

      python.on("close", (code) => {
        if (code !== 0) {
          console.error(`[RAG] Python process exited with code ${code}`);
          console.error(`[RAG] stderr: ${stderr}`);
          reject(new Error(`Python script failed with code ${code}`));
          return;
        }

        try {
          // Ищем JSON в выводе
          const jsonMatch = stdout.match(/\{[\s\S]*\}/);
          if (!jsonMatch) {
            console.warn("[RAG] No JSON found in Python output");
            reject(new Error("No JSON response from Python script"));
            return;
          }

          const response: PythonResponse = JSON.parse(jsonMatch[0]);

          if (!response.success) {
            console.error(`[RAG] Python error: ${response.error}`);
            reject(new Error(response.error || "Unknown Python error"));
            return;
          }

          const answer = response.answer || "";
          const sources = response.sources || [];

          console.log(`[RAG] Success: got answer (${answer.length} chars) and ${sources.length} sources`);

          resolve({ answer, sources });
        } catch (error) {
          console.error("[RAG] Failed to parse Python response:", error);
          console.error("[RAG] stdout:", stdout);
          reject(error);
        }
      });

      python.on("error", (error) => {
        console.error("[RAG] Failed to spawn Python process:", error);
        reject(error);
      });
    } catch (error) {
      console.error("[RAG] queryRAG error:", error);
      reject(error);
    }
  });
}

/**
 * Запросить релевантные чанки из ChromaDB (без генерации ответа)
 * 
 * @param question - Вопрос пользователя
 * @param topK - Количество результатов (по умолчанию 3)
 * @returns Массив ChatSource с релевантными документами
 */
export async function queryChromaDB(
  question: string,
  topK: number = 3
): Promise<ChatSource[]> {
  try {
    const { sources } = await queryRAG(question, topK);
    return sources;
  } catch (error) {
    console.error("[ChromaDB] queryChromaDB error:", error);
    return [];
  }
}

/**
 * Проверить, доступна ли Python среда и необходимые модули
 */
export async function checkPythonEnvironment(): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const python = spawn("python", ["-c", "import chromadb; import torch; import transformers; import sentence_transformers; print('OK')"]);

      let output = "";
      python.stdout.on("data", (data) => {
        output += data.toString();
      });

      python.on("close", (code) => {
        if (code === 0 && output.includes("OK")) {
          console.log("[RAG] ✅ Python environment is ready");
          resolve(true);
        } else {
          console.warn("[RAG] ⚠️ Python environment check failed");
          resolve(false);
        }
      });

      python.on("error", () => {
        console.error("[RAG] ❌ Python not found or not executable");
        resolve(false);
      });

      // Timeout after 10 seconds
      setTimeout(() => {
        python.kill();
        resolve(false);
      }, 10000);
    } catch (error) {
      console.error("[RAG] checkPythonEnvironment error:", error);
      resolve(false);
    }
  });
}
