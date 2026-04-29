let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
    currentUser = db.getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // Carregar perfil
    loadProfile();
    
    // Modal de edição
    setupEditModal();
});

function loadProfile() {
    document.getElementById('profileFullName').textContent = currentUser.fullName;
    document.getElementById('profileUsername').textContent = `@${currentUser.username}`;
    document.getElementById('profileAvatar').textContent = currentUser.avatar || '👤';
    
    // Informações pessoais
    const personalInfo = document.getElementById('personalInfo');
    personalInfo.innerHTML = `
        <p><strong>📧 Email:</strong> ${currentUser.email}</p>
        <p><strong>🎂 Nascimento:</strong> ${currentUser.birthDate ? formatDateBr(currentUser.birthDate) : 'Não informado'}</p>
        <p><strong>🏠 Cidade:</strong> ${currentUser.city || 'Não informado'}</p>
        <p><strong>💼 Profissão:</strong> ${currentUser.profession || 'Não informado'}</p>
        <p><strong>📅 Membro desde:</strong> ${formatDateBr(currentUser.createdAt)}</p>
    `;
    
    document.getElementById('aboutMe').textContent = currentUser.about || 'Nenhuma informação fornecida.';
    
    // Carregar posts do usuário
    loadUserPosts();
}

function loadUserPosts() {
    const posts = db.getUserPosts(currentUser.id);
    const container = document.getElementById('userPosts');
    
    if (posts.length === 0) {
        container.innerHTML = '<p>Nenhum post ainda.</p>';
        return;
    }
    
    container.innerHTML = posts.map(post => `
        <div class="post-card">
            <div class="post-header">
                <div class="post-avatar">${currentUser.avatar || '👤'}</div>
                <div class="post-author">
                    <h4>${currentUser.fullName}</h4>
                    <small>@${currentUser.username}</small>
                </div>
                <div class="post-date">${formatDateBr(post.createdAt)}</div>
            </div>
            <div class="post-content">
                <p>${escapeHtml(post.content)}</p>
            </div>
            <div class="post-actions">
                <span>❤️ ${post.likes.length} curtidas</span>
            </div>
        </div>
    `).join('');
}

function setupEditModal() {
    const modal = document.getElementById('editModal');
    const btn = document.getElementById('editProfileBtn');
    const span = document.getElementsByClassName('close')[0];
    
    btn.onclick = function() {
        // Preencher formulário com dados atuais
        document.getElementById('editNome').value = currentUser.fullName;
        document.getElementById('editCidade').value = currentUser.city || '';
        document.getElementById('editProfissao').value = currentUser.profession || '';
        document.getElementById('editSobre').value = currentUser.about || '';
        modal.style.display = 'block';
    }
    
    span.onclick = function() {
        modal.style.display = 'none';
    }
    
    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    }
    
    const editForm = document.getElementById('editProfileForm');
    editForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const updates = {
            fullName: document.getElementById('editNome').value,
            city: document.getElementById('editCidade').value,
            profession: document.getElementById('editProfissao').value,
            about: document.getElementById('editSobre').value
        };
        
        const updatedUser = db.updateUser(currentUser.id, updates);
        if (updatedUser) {
            currentUser = updatedUser;
            db.setCurrentUser(currentUser);
            loadProfile();
            modal.style.display = 'none';
            alert('Perfil atualizado com sucesso!');
        }
    });
}

function formatDateBr(dateString) {
    if (!dateString) return 'Data não disponível';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}