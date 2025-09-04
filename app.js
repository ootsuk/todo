// app.js

document.addEventListener('DOMContentLoaded', () => {
    const todoList = document.getElementById('todo-list');
    const addTaskForm = document.getElementById('add-task-form');
    const newTaskInput = document.getElementById('new-task-input');
    const newTaskDueDate = document.getElementById('new-task-due-date');
    const newTaskPriority = document.getElementById('new-task-priority');

    const API_URL = 'http://localhost:3000/todos';

    // --- API通信関数 ---

    // GET: 全てのタスクを取得する
    const fetchTasks = async () => {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) throw new Error('Network response was not ok');
            const tasks = await response.json();
            renderTasks(tasks);
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
        }
    };

    // POST: 新しいタスクを追加する
    const addTask = async (description, priority, dueDate) => {
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ description, priority, dueDate }),
            });
            if (!response.ok) throw new Error('Failed to add task');
            const newTask = await response.json();
            renderTask(newTask, true); // 新しいタスクをアニメーション付きで描画
        } catch (error) {
            console.error('Failed to add task:', error);
        }
    };

    // PUT: タスクを更新する (汎用)
    const updateTask = async (id, data) => {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error('Failed to update task');
            // 優先度変更で並び順が変わる可能性があるため、リスト全体を再描画
            fetchTasks(); // リストを再描画
        } catch (error) {
            console.error('Failed to update task:', error);
        }
    };

    // PUT: タスクの並び順を更新する
    const reorderTasks = async (orderedIds) => {
        try {
            await fetch(`${API_URL}/order`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderedIds }),
            });
        } catch (error) {
            console.error('Failed to reorder tasks:', error);
        }
    };

    // DELETE: タスクを削除する
    const deleteTask = async (id, element) => {
        try {
            element.classList.add('fade-out');
            element.addEventListener('animationend', async () => {
                await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
                element.remove();
                // もしリストが空になったらメッセージを表示
                if (todoList.children.length === 0) {
                    todoList.innerHTML = '<li class="empty-message">タスクはありません。</li>';
                }
            });
        } catch (error) {
            console.error('Failed to delete task:', error);
        }
    };

    // --- DOM操作 ---

    // タスクリストを描画する
    const renderTasks = (tasks) => {
        todoList.innerHTML = '';
        if (tasks.length === 0) {
            todoList.innerHTML = '<li class="empty-message">タスクはありません。</li>';
            return;
        }
        tasks.forEach(task => renderTask(task));
    };

    // 個別のタスクを描画する
    const renderTask = (task, withAnimation = false) => {
        // もし「タスクはありません」メッセージがあれば削除
        const emptyMessage = todoList.querySelector('.empty-message');
        if (emptyMessage) emptyMessage.remove();

        // 期限切れチェック
        let isOverdue = false;
        if (task.dueDate && !task.done) {
            const today = new Date();
            const dueDate = new Date(task.dueDate);
            today.setHours(0, 0, 0, 0);
            dueDate.setHours(0, 0, 0, 0);
            if (dueDate < today) {
                isOverdue = true;
            }
        }

        const item = document.createElement('li');
        item.className = `todo-item ${task.done ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`;
        if (withAnimation) item.classList.add('fade-in');
        item.dataset.id = task.id;
        item.draggable = true; // ドラッグ可能にする

        const priorityIndicator = document.createElement('span');
        priorityIndicator.className = `priority-indicator priority-${task.priority || 'medium'}`;
        priorityIndicator.title = `優先度: ${task.priority}`;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.done;
        checkbox.addEventListener('change', () => updateTask(task.id, { done: checkbox.checked }));

        const label = document.createElement('label');
        label.textContent = task.description;
        label.addEventListener('dblclick', () => {
            const currentDescription = label.textContent;
            const input = document.createElement('input');
            input.type = 'text';
            input.value = currentDescription;
            input.className = 'edit-input';

            item.replaceChild(input, label);
            input.focus();

            const saveChanges = async () => {
                const newDescription = input.value.trim();
                if (newDescription && newDescription !== currentDescription) {
                    label.textContent = newDescription;
                    await updateTask(task.id, { description: newDescription });
                }
                item.replaceChild(label, input);
            };

            input.addEventListener('blur', saveChanges);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    input.blur(); // blurイベントを発火させて保存
                } else if (e.key === 'Escape') {
                    item.replaceChild(label, input);
                }
            });
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '×';
        deleteBtn.addEventListener('click', () => deleteTask(task.id, item));

        const dueDateSpan = document.createElement('span');
        dueDateSpan.className = 'due-date';
        if (task.dueDate) {
            const date = new Date(task.dueDate);
            dueDateSpan.textContent = `${date.getMonth() + 1}/${date.getDate() + 1}`;
        }

        item.appendChild(priorityIndicator);
        item.appendChild(checkbox);
        item.appendChild(label);
        item.appendChild(dueDateSpan);
        item.appendChild(deleteBtn);
        todoList.appendChild(item);
    };

    // --- イベントリスナー ---

    // タスク追加フォームの送信イベント
    addTaskForm.addEventListener('submit', (e) => {
        e.preventDefault(); // フォームのデフォルトの送信動作をキャンセル
        const description = newTaskInput.value.trim();
        const dueDate = newTaskDueDate.value;
        const priority = newTaskPriority.value;
        if (description) {
            addTask(description, priority, dueDate || null);
            newTaskInput.value = ''; // 入力欄をクリア
            newTaskDueDate.value = ''; // 日付入力欄をクリア
        }
    });

    // ドラッグ＆ドロップのイベントリスナー
    let draggedItem = null;

    todoList.addEventListener('dragstart', (e) => {
        draggedItem = e.target;
        setTimeout(() => e.target.classList.add('dragging'), 0);
    });

    todoList.addEventListener('dragend', (e) => {
        e.target.classList.remove('dragging');
        const orderedIds = [...todoList.children].map(child => parseInt(child.dataset.id));
        reorderTasks(orderedIds);
    });

    todoList.addEventListener('dragover', (e) => {
        e.preventDefault();
        const afterElement = getDragAfterElement(todoList, e.clientY);
        if (afterElement == null) {
            todoList.appendChild(draggedItem);
        } else {
            todoList.insertBefore(draggedItem, afterElement);
        }
    });

    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.todo-item:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            return (offset < 0 && offset > closest.offset) ? { offset: offset, element: child } : closest;
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    // --- 初期化 ---
    fetchTasks();
});