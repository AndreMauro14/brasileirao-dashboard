let currentPage = 0;
const PAGE_SIZE = 15;
let totalCount = 0;

async function loadJogadores() {
    const nome = document.getElementById('searchNome').value;
    const time = document.getElementById('filterTime').value;
    const posicao = document.getElementById('filterPosicao').value;

    try {
        const data = await back4app.list({
            skip: currentPage * PAGE_SIZE,
            limit: PAGE_SIZE,
            nome, time, posicao
        });
        totalCount = data.count || 0;
        renderJogadores(data.results || []);
        updatePagination();
    } catch (err) {
        console.error('Erro ao carregar jogadores:', err);
        document.getElementById('jogadoresBody').innerHTML =
            '<tr><td colspan="9" class="text-center text-danger py-3">Erro ao carregar dados. Verifique as credenciais do Back4App.</td></tr>';
    }
}

function renderJogadores(jogadores) {
    const tbody = document.getElementById('jogadoresBody');
    if (jogadores.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-3">Nenhum jogador encontrado.</td></tr>';
        return;
    }
    tbody.innerHTML = jogadores.map(j => `
        <tr>
            <td><strong>${j.Name || ''}</strong></td>
            <td>${j.Idade || ''}</td>
            <td><span class="badge bg-secondary">${j.Position || ''}</span></td>
            <td>${j.Time || ''}</td>
            <td>${j.Gols || 0}</td>
            <td>${j.Assis || 0}</td>
            <td>${(j.xG || 0).toFixed(1)}</td>
            <td>${j.Value || ''}</td>
            <td class="text-nowrap">
                <button class="btn-action btn-edit" onclick="openEditModal('${j.objectId}', ${JSON.stringify(j).replace(/"/g, '&quot;')})" title="Editar">
                    <i class="bi bi-pencil-fill"></i>
                </button>
                <button class="btn-action btn-delete" onclick="openDeleteModal('${j.objectId}')" title="Excluir">
                    <i class="bi bi-trash-fill"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function updatePagination() {
    const total = Math.ceil(totalCount / PAGE_SIZE);
    const current = currentPage + 1;
    document.getElementById('paginacaoInfo').textContent = `Página ${current} de ${total || 1} (${totalCount} jogadores)`;
    document.getElementById('btnPrev').disabled = currentPage === 0;
    document.getElementById('btnNext').disabled = current >= total;
}

function prevPage() { if (currentPage > 0) { currentPage--; loadJogadores(); } }
function nextPage() { currentPage++; loadJogadores(); }

function openCreateModal() {
    document.getElementById('modalTitle').textContent = 'Novo Jogador';
    document.getElementById('editId').value = '';
    document.getElementById('inputNome').value = '';
    document.getElementById('inputIdade').value = '';
    document.getElementById('inputPosicao').value = '';
    document.getElementById('inputTime').value = '';
    document.getElementById('inputValor').value = '';
    document.getElementById('inputGols').value = '0';
    document.getElementById('inputAssis').value = '0';
    document.getElementById('inputXG').value = '0';
}

function openEditModal(id, data) {
    document.getElementById('modalTitle').textContent = 'Editar Jogador';
    document.getElementById('editId').value = id;
    document.getElementById('inputNome').value = data.Name || '';
    document.getElementById('inputIdade').value = data.Idade || '';
    document.getElementById('inputPosicao').value = data.Position || '';
    document.getElementById('inputTime').value = data.Time || '';
    document.getElementById('inputValor').value = data.Value || '';
    document.getElementById('inputGols').value = data.Gols || 0;
    document.getElementById('inputAssis').value = data.Assis || 0;
    document.getElementById('inputXG').value = data.xG || 0;
    new bootstrap.Modal(document.getElementById('modalJogador')).show();
}

async function saveJogador() {
    const id = document.getElementById('editId').value;
    const payload = {
        Name: document.getElementById('inputNome').value,
        Idade: parseInt(document.getElementById('inputIdade').value) || 0,
        Position: document.getElementById('inputPosicao').value,
        Time: document.getElementById('inputTime').value,
        Value: document.getElementById('inputValor').value,
        Gols: parseInt(document.getElementById('inputGols').value) || 0,
        Assis: parseInt(document.getElementById('inputAssis').value) || 0,
        xG: parseFloat(document.getElementById('inputXG').value) || 0
    };

    try {
        if (id) {
            await back4app.update(id, payload);
        } else {
            await back4app.create(payload);
        }
        bootstrap.Modal.getInstance(document.getElementById('modalJogador')).hide();
        loadJogadores();
        refreshCharts();
    } catch (err) {
        alert('Erro ao salvar: ' + err.message);
    }
}

function openDeleteModal(id) {
    document.getElementById('deleteId').value = id;
    new bootstrap.Modal(document.getElementById('modalDelete')).show();
}

async function confirmDelete() {
    const id = document.getElementById('deleteId').value;
    try {
        await back4app.remove(id);
        bootstrap.Modal.getInstance(document.getElementById('modalDelete')).hide();
        loadJogadores();
        refreshCharts();
    } catch (err) {
        alert('Erro ao excluir: ' + err.message);
    }
}