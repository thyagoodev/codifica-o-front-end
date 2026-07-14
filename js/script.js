// Array para guardar todas as tarefas em memória
let tasks = [];

// Seleção de elementos da DOM
const taskForm = document.getElementById('task-form');
const listAberto = document.getElementById('list-aberto');
const listAndamento = document.getElementById('list-andamento');
const listFinalizada = document.getElementById('list-finalizada');

// Formatar data para exibição PT-BR (dd/mm/aaaa)
function formatDate(dateString) {
    const parts = dateString.split('-');
    if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateString;
}

// Manipulador de submit do formulário
taskForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const title = document.getElementById('task-title').value;
    const user = document.getElementById('task-user').value;
    const desc = document.getElementById('task-desc').value;
    const priority = document.querySelector('input[name="priority"]:checked').value;
    const date = document.getElementById('task-date').value;

    const newTask = {
        id: Date.now(),
        title: title,
        user: user,
        description: desc,
        priority: priority, // 'BAIXA', 'MÉDIA' ou 'ALTA'
        date: formatDate(date),
        status: 'ABERTO' // Toda tarefa entra inicialmente como "Aberto"
    };

    tasks.push(newTask);
    taskForm.reset();
    renderBoard();
});

// Atualiza o quadro inteiro e os contadores
function renderBoard() {
    // Limpar as listas atuais
    listAberto.innerHTML = '';
    listAndamento.innerHTML = '';
    listFinalizada.innerHTML = '';

    // Contadores de prioridade e de status
    let counts = {
        BAIXA: 0,
        MÉDIA: 0,
        ALTA: 0,
        ABERTO: 0,
        ANDAMENTO: 0,
        FINALIZADA: 0
    };

    tasks.forEach(task => {
        // Atualizar contadores baseados na prioridade e status
        counts[task.priority]++;
        counts[task.status]++;

        // Criação do card HTML dinâmico
        const card = document.createElement('div');
        card.className = `task-card border-${getPriorityClass(task.priority)}`;

        // Links de ações baseados no status do card
        let actionLinks = '';
        if (task.status === 'ABERTO') {
            actionLinks = `
                <span onclick="moveTask(${task.id}, 'ANDAMENTO')">Em Andamento</span>
                <span onclick="moveTask(${task.id}, 'FINALIZADA')">Finalizar</span>
            `;
        } else if (task.status === 'ANDAMENTO') {
            actionLinks = `
                <span onclick="moveTask(${task.id}, 'ABERTO')">Reabrir</span>
                <span onclick="moveTask(${task.id}, 'FINALIZADA')">Finalizar</span>
            `;
        } else if (task.status === 'FINALIZADA') {
            actionLinks = `
                <span onclick="moveTask(${task.id}, 'ABERTO')">Reabrir</span>
                <span onclick="moveTask(${task.id}, 'ANDAMENTO')">Em Andamento</span>
            `;
        }

        card.innerHTML = `
            <h3>${task.title}</h3>
            <p class="responsible">${task.user}</p>
            <p class="description">${task.description}</p>
            <p class="due-date">DATA ENTREGA TAREFA <br>${task.date}</p>
            <p class="prio-badge prio-${getPriorityClass(task.priority)}">${task.priority}</p>
            <div class="task-actions">
                ${actionLinks}
            </div>
            <span class="btn-remove" onclick="removeTask(${task.id})">Remover</span>
        `;

        // Renderizar na coluna correta
        if (task.status === 'ABERTO') {
            listAberto.appendChild(card);
        } else if (task.status === 'ANDAMENTO') {
            listAndamento.appendChild(card);
        } else if (task.status === 'FINALIZADA') {
            listFinalizada.appendChild(card);
        }
    });

    // Atualizar números de contadores na UI
    document.getElementById('prio-low-count').innerText = counts['BAIXA'];
    document.getElementById('prio-mid-count').innerText = counts['MÉDIA'];
    document.getElementById('prio-high-count').innerText = counts['ALTA'];

    document.getElementById('count-aberto').innerText = counts['ABERTO'];
    document.getElementById('count-andamento').innerText = counts['ANDAMENTO'];
    document.getElementById('count-finalizada').innerText = counts['FINALIZADA'];
}

// Funções utilitárias globais (acessadas no HTML inline do card)
window.moveTask = function (id, newStatus) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            task.status = newStatus;
        }
        return task;
    });
    renderBoard();
};

window.removeTask = function (id) {
    tasks = tasks.filter(task => task.id !== id);
    renderBoard();
};

function getPriorityClass(priority) {
    if (priority === 'BAIXA') return 'low';
    if (priority === 'MÉDIA') return 'mid';
    if (priority === 'ALTA') return 'high';
    return '';
}

// Inicializar renderização caso existam dados estáticos (inicialmente vazio)
renderBoard();