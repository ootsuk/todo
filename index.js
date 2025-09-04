// /path/to/your/project/node-todo-api/index.js
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const TODO_FILE = path.join(__dirname, 'todos.json');

// JSONリクエストボディをパースするためのミドルウェア
app.use(express.json());

// フロントエンドのファイル（HTML, CSS, JS）を提供するためのミドルウェア
// これにより、ブラウザから http://localhost:3000/ にアクセスすると index.html が表示されます
app.use(express.static(__dirname));

// --- データ操作ヘルパー関数 ---

// ファイルからタスクを読み込む
const readTasks = () => {
    if (!fs.existsSync(TODO_FILE)) {
        return [];
    }
    try {
        const data = fs.readFileSync(TODO_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading tasks file:", error);
        return [];
    }
};

// ファイルにタスクを書き込む
const writeTasks = (tasks) => {
    try {
        fs.writeFileSync(TODO_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
    } catch (error) {
        console.error("Error writing tasks file:", error);
    }
};

// --- APIエンドポイント ---

// GET /todos - 全てのタスクを取得
app.get('/todos', (req, res) => {
    const tasks = readTasks();
    // orderプロパティでソートして返す
    const sortedTasks = tasks.sort((a, b) => (a.order || 0) - (b.order || 0));
    res.json(sortedTasks);
});

// GET /todos/:id - IDで単一のタスクを取得
app.get('/todos/:id', (req, res) => {
    const tasks = readTasks();
    const task = tasks.find(t => t.id === parseInt(req.params.id));
    if (task) {
        res.json(task);
    } else {
        res.status(404).send('Task not found');
    }
});

// POST /todos - 新しいタスクを作成
app.post('/todos', (req, res) => {
    if (!req.body.description || req.body.description.trim() === '') {
        return res.status(400).send('Description is required');
    }

    const tasks = readTasks();
    const validPriorities = ['high', 'medium', 'low'];
    const priority = validPriorities.includes(req.body.priority) ? req.body.priority : 'medium';
    const dueDate = req.body.dueDate || null; // dueDateがなければnull

    const maxId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) : 0;
    const newId = maxId + 1;
    const newTask = {
        id: newId,
        description: req.body.description,
        done: false,
        priority: priority,
        dueDate: dueDate,
        order: tasks.length // 新しいタスクをリストの最後に追加
    };

    tasks.push(newTask);
    writeTasks(tasks);
    res.status(201).json(newTask);
});

app.put('/todos/:id', (req, res) => {
    const tasks = readTasks();
    const taskIndex = tasks.findIndex(t => t.id === parseInt(req.params.id));

    if (taskIndex === -1) {
        return res.status(404).send('Task not found');
    }

    const task = tasks[taskIndex];

    // descriptionがリクエストに含まれていれば更新
    if (req.body.description !== undefined) {
        if (typeof req.body.description !== 'string' || req.body.description.trim() === '') {
            return res.status(400).send('Description must be a non-empty string');
        }
        task.description = req.body.description.trim();
    }

    // doneがリクエストに含まれていれば更新
    if (req.body.done !== undefined) {
        if (typeof req.body.done !== 'boolean') {
            return res.status(400).send('A boolean "done" property is required');
        }
        task.done = req.body.done;
    }

    // priorityがリクエストに含まれていれば更新
    if (req.body.priority !== undefined) {
        const validPriorities = ['high', 'medium', 'low'];
        if (!validPriorities.includes(req.body.priority)) {
            return res.status(400).send('Invalid priority value. Must be one of: ' + validPriorities.join(', '));
        }
        task.priority = req.body.priority;
    }

    // dueDateがリクエストに含まれていれば更新
    if (req.body.dueDate !== undefined) {
        // 簡単な日付形式のチェック（例: 'YYYY-MM-DD'）。より厳密な検証も可能です。
        task.dueDate = req.body.dueDate;
    }

    writeTasks(tasks);
    res.json(task);
});

// PUT /todos/order - タスクの並び順を更新
app.put('/todos/order', (req, res) => {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
        return res.status(400).send('orderedIds must be an array');
    }

    let tasks = readTasks();
    // 新しい順序に基づいて各タスクのorderプロパティを更新
    tasks.forEach(task => {
        const newIndex = orderedIds.indexOf(task.id);
        task.order = newIndex !== -1 ? newIndex : task.order;
    });

    writeTasks(tasks);
    res.status(200).send('Order updated');
});

// DELETE /todos/:id - タスクを削除
app.delete('/todos/:id', (req, res) => {
    let tasks = readTasks();
    const taskExists = tasks.some(t => t.id === parseInt(req.params.id));

    if (!taskExists) {
        return res.status(404).send('Task not found');
    }

    tasks = tasks.filter(t => t.id !== parseInt(req.params.id));
    writeTasks(tasks);
    res.status(204).send(); // No Content
});


// サーバーを起動
app.listen(PORT, () => {
    console.log(`Todo API server is running at http://localhost:${PORT}`);
});
