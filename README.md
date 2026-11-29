# Agro RAG

[English](#english) | [Русский](#русский) | [日本語](#日本語)

---

## Preview

<img width="1421" height="511" alt="image" src="https://github.com/user-attachments/assets/93230754-7ab1-4035-b2de-8a5de60dde15" />





https://github.com/user-attachments/assets/64c7dece-c59c-44cc-8c70-c0a40d12e595



<img width="1297" height="364" alt="image" src="https://github.com/user-attachments/assets/9992c822-eedf-4289-946f-59d3685bad46" />
<img width="1281" height="214" alt="image" src="https://github.com/user-attachments/assets/4e4df4a4-e3b2-44c9-8a4e-e8e1aacb0fe2" />




---

## English

### About

**Agro RAG** is a fullstack AI application built for agricultural knowledge retrieval. The project was developed under the name **VaRag** and won a **1,000,000 ruble (approx. $11,500 USD) grant** from **FASIE** (Foundation for Assistance to Small Innovative Enterprises in Science and Technology). The victory was awarded on **July 15, 2026** within the **Student Startup competition, batch 7**. The project is listed under number **428** in the official results: [FSI2026_STS_FIN.pdf](https://www.fasie.ru/upload/docs/FSI2026_STS_FIN.pdf).

It connects a React frontend, a Node.js backend, and a Python RAG pipeline to give accurate answers backed by real document sources.

The neural network responds only to questions related to the agricultural sector, citing specific sources. The information is never unsubstantiated. After each response, users can view the original sources and the similarity percentage for each retrieved text fragment.

The system uses ChromaDB as a vector store to search through agricultural documentation. When a user asks a question, the app finds the most relevant chunks and generates a contextual answer using a language model. Every response includes references to the original sources, with section names and similarity scores.

Key features include user authentication with role-based access, persistent chat history, OAuth integration, and AWS S3 support for document uploads.

### Tech Stack

**Frontend:** React, TypeScript, Vite, shadcn/ui, Tailwind CSS, Wouter, tRPC Client, TanStack Query, Framer Motion, Recharts

**Backend:** Node.js, Express, tRPC, Drizzle ORM, MySQL, bcrypt, Jose

**AI and Data:** Python, ChromaDB, LLM embeddings, RAG pipeline

**Infrastructure:** AWS S3, OAuth 2.0, pnpm monorepo

### Architecture

The project is organized as a monorepo. The `client` directory holds the React SPA. The `server` directory contains the tRPC API and business logic. The `shared` package stores common TypeScript types and constants. The `scripts` directory includes Python utilities for vector database setup and advanced RAG operations.

### Getting Started

1. Clone the repository
2. Install dependencies with `pnpm install`
3. Copy `.env.example` to `.env` and fill in your credentials
4. Set up the ChromaDB vector store with `pnpm setup:chroma`
5. Start the development server with `pnpm dev`

**Author & Lead Developer:** Oleg Nyupin (B.Sc. Candidate in Information Systems and Technologies, RSAU-MTAA).

### License

MIT

---

## Русский

### О проекте

**Agro RAG** — это fullstack-приложение с искусственным интеллектом для поиска и обработки агрономических знаний. Проект разрабатывался под названием **VaRag** и победил в конкурсе на получение гранта в размере **1 000 000 рублей** от **ФАСИЕ** (Фонд содействия развитию малых форм предприятий в научно-технической сфере). Победа была одержана **15 июля 2026 года** в рамках конкурса **«Студенческий стартап» (очередь 7)**. Проект указан под номером **428** в официальных итогах: [FSI2026_STS_FIN.pdf](https://www.fasie.ru/upload/docs/FSI2026_STS_FIN.pdf).

Приложение объединяет фронтенд на React, бэкенд на Node.js и Python-пайплайн RAG, чтобы выдавать точные ответы с ссылками на реальные документы.

Нейросеть отвечает исключительно на вопросы, касающиеся аграрной сферы, с обязательным указанием источников. Информация не является голословной. После каждого ответа пользователь может ознакомиться с первоисточниками и процентом схожести найденного фрагмента с запросом.

Система использует ChromaDB в качестве векторного хранилища для поиска релевантных фрагментов агрономической документации. Когда пользователь задаёт вопрос, приложение находит наиболее похожие отрывки и генерирует контекстный ответ с помощью языковой модели. Каждый ответ сопровождается ссылками на первоисточники, включая названия разделов и оценки схожести.

Основные возможности: аутентификация пользователей с разграничением ролей, сохранение истории переписки, интеграция с OAuth и поддержка загрузки документов через AWS S3.

### Стек технологий

**Фронтенд:** React, TypeScript, Vite, shadcn/ui, Tailwind CSS, Wouter, tRPC Client, TanStack Query, Framer Motion, Recharts

**Бэкенд:** Node.js, Express, tRPC, Drizzle ORM, MySQL, bcrypt, Jose

**ИИ и данные:** Python, ChromaDB, нейросетевые эмбеддинги, RAG-пайплайн

**Инфраструктура:** AWS S3, OAuth 2.0, монорепозиторий на pnpm

### Архитектура

Проект построен по принципу монорепозитория. Директория `client` содержит React SPA. Директория `server` отвечает за tRPC API и бизнес-логику. Пакет `shared` хранит общие TypeScript-типы и константы. Директория `scripts` включает Python-утилиты для инициализации векторной базы данных и расширенных RAG-операций.

### Быстрый старт

1. Клонируйте репозиторий
2. Установите зависимости командой `pnpm install`
3. Скопируйте `.env.example` в `.env` и заполните учётные данные
4. Инициализируйте векторное хранилище ChromaDB командой `pnpm setup:chroma`
5. Запустите сервер разработки командой `pnpm dev`

### Лицензия

MIT

---

## 日本語

### 概要

**Agro RAG**は、農業知識の検索と処理を目的としたフルスタックAIアプリケーションです。本プロジェクトは**VaRag**という名前で開発され、**FASIE**（科学技術分野の小規模企業発展支援基金）から**100万ルーブル（約170万円）**の助成金を獲得しました。受賞日は**2026年7月15日**で、**「学生スタートアップ」コンクール（第7回）**での成果です。プロジェクトは公式結果の**428番**として記載されています：[FSI2026_STS_FIN.pdf](https://www.fasie.ru/upload/docs/FSI2026_STS_FIN.pdf)。

ReactベースのフロントエンドとNode.jsバックエンド、そしてPython製のRAGパイプラインを組み合わせ、専門文書から正確で出典付きの回答を提供します。

ニューラルネットワークは農業分野に関する質問にのみ回答し、必ず出典を明示します。情報は根拠のないものではありません。各回答の後、ユーザーは原文の出典と、検索されたテキストフラグメントとの類似度パーセンテージを確認できます。

システムはベクトルストアとしてChromaDBを使用し、農業関連ドキュメントの関連性の高いチャンクを検索します。ユーザーが質問をすると、アプリは最も類似した段落を取得し、言語モデルを使って文脈に沿った回答を生成します。すべての回答には、元の出典への参照、セクション名、類似度スコアが含まれます。

主な機能として、ロールベースのアクセス制御付きユーザー認証、チャット履歴の永続化、OAuth連携、AWS S3による文書アップロード機能があります。

### 技術スタック

**フロントエンド:** React、TypeScript、Vite、shadcn/ui、Tailwind CSS、Wouter、tRPC Client、TanStack Query、Framer Motion、Recharts

**バックエンド:** Node.js、Express、tRPC、Drizzle ORM、MySQL、bcrypt、Jose

**AIとデータ:** Python、ChromaDB、ニューラル埋め込みモデル、RAGパイプライン

**インフラ:** AWS S3、OAuth 2.0、pnpmモノレポ

### アーキテクチャ

本プロジェクトはモノレポ構成になっています。`client`ディレクトリにはReact SPAが、`server`ディレクトリにはtRPC APIとビジネスロジックが含まれています。`shared`パッケージには共通のTypeScript型と定数が格納されています。`scripts`ディレクトリには、ベクトルデータベースの初期化や高度なRAG処理を行うPythonユーティリティが入っています。

### セットアップ方法

1. リポジトリをクローンする
2. `pnpm install` で依存関係をインストールする
3. `.env.example` を `.env` にコピーし、認証情報を入力する
4. `pnpm setup:chroma` でChromaDBのベクトルストアをセットアップする
5. `pnpm dev` で開発サーバーを起動する

**開発者・リードアーキテクト:** Oleg Nyupin（ロシア国立農業大学・チミリャーゼフ農業アカデミー 情報システム・技術専攻）

### ライセンス

MIT
