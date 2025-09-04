 # Todoリスト API
 
 Node.js と Express を使用して構築された、シンプルなTodoリストアプリケーションのためのREST APIです。タスクデータは `todos.json` ファイルに保存されます。
 
 ## ✨ 主な機能
 
 - タスクの一覧取得
 - IDによる個別タスクの取得
 - 新規タスクの作成
 - タスクの編集（内容・完了状態・優先度・期限日）
 - タスクの削除
 
 ## 🛠️ 使用技術
 
 - Node.js
 - Express.js
 
 ## 🚀 使い方
 
 ### 前提条件
 
 - Node.js (v14以降を推奨)
 
 ### インストール
 
 1. このリポジトリをクローンします。
 2. プロジェクトのルートディレクトリで、依存関係をインストールします。
    ```bash
    npm install
    ```
 
 ### 実行
 
 サーバーを起動するには、以下のコマンドを実行します。
 
 ```bash
 node index.js
 ```
 
 サーバーは `http://localhost:3000` で起動します。
 
 ## 📚 APIエンドポイント
 
 ### タスクをすべて取得
 
 - **GET** `/todos`
 - **説明:** 保存されているすべてのタスクのリストを返します。
 - **レスポンス例:**
   ```json
   [
     {
       "id": 1,
       "description": "Node.jsでAPIを作る",
       "done": false
     }
   ]
   ```
 
 ### IDでタスクを取得
 
 - **GET** `/todos/:id`
 - **説明:** 指定されたIDのタスクを1件返します。
 - **パラメータ:**
   - `id` (必須): タスクのID
 - **レスポンス例:**
   ```json
   {
     "id": 1,
     "description": "Node.jsでAPIを作る",
     "done": false
   }
   ```
 - **エラーレスポンス:**
   - `404 Not Found`: タスクが見つからない場合
 
 ### 新しいタスクを作成
 
 - **POST** `/todos`
 - **説明:** 新しいタスクを作成します。
 - **リクエストボディ:**
    ```json
    {
      "description": "新しいタスクの内容",
      "priority": "medium",
      "dueDate": "2023-12-31"
    }
    ```
 - **レスポンス例 (201 Created):**
   ```json
   {
     "id": 2,
     "description": "新しいタスクの内容",
     "done": false
   }
   ```
   *`priority`と`dueDate`は任意です。*
 
 ### タスクを更新
 
 - **PUT** `/todos/:id`
 - **説明:** 既存のタスクの内容、完了状態、優先度を更新します。
 - **パラメータ:**
   - `id` (必須): タスクのID
 - **リクエストボディ (例):**
   ```json
   {
     "description": "更新されたタスクの内容",
     "priority": "high",
     "done": true,
     "dueDate": "2024-01-15"
   }
   ```
   *`description`, `priority`, `done`, `dueDate` は更新したい項目のみ指定できます。*
 - **レスポンス例:**
   ```json
   {
     "id": 1,
     "description": "更新されたタスクの内容",
     "done": true
   }
   ```
 
 ### タスクを削除
 
 - **DELETE** `/todos/:id`
 - **説明:** 指定されたIDのタスクを削除します。
 - **パラメータ:**
   - `id` (必須): タスクのID
 - **成功レスポンス:**
   - `204 No Content`# todo
