// Funcionalidades principais da rede social
let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
    // Verificar login
    currentUser = db.getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // Atualizar informações do usuário
    updateUserInfo();
    
    // Inicializar página
    initializeHome();
    
    // Configurar eventos
    setupEvents();
    
    // Carregar feed
    loadFeed();
    
    // Carregar páginas
    loadFriends();
    loadCommunities();
    loadScraps();
    loadTopCommunities();
});

function updateUserInfo() {
    document.getElementById('userNameDisplay').textContent = currentUser.fullName.split(' ')[0];
    document.getElementById('profileName').textContent = currentUser.fullName;
    document.getElementById('profileUsername').textContent = `@${currentUser.username}`;
    document.getElementById('profileAvatar').textContent = currentUser.avatar || '👤';
    
    // Contar posts do usuário
    const userPosts = db.getUserPosts(currentUser.id);
    document.getElementById('postCount').textContent = userPosts.length;
    
    // Contar amigos
    const friends = db.getFriends(currentUser.id);
    document.getElementById('friendsCount').textContent = friends.length;
}

function initializeHome() {
    // Menu de navegação
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            
            menuItems.forEach(m => m.classList.remove('active'));
            this.classList.add('active');
            
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            document.getElementById(`${page}Page`).classList.add('active');
            
            // Recarregar dados específicos da página
            if (page === 'amigos') loadFriends();
            else if (page === 'comunidades') loadCommunities();
            else if (page === 'recados') loadScraps();
            else if (page === 'feed') loadFeed();
            else if (page === 'busca') resetSearch();
        });
    });
}

function setupEvents() {
    // Publicar post
    const publishBtn = document.getElementById('publishBtn');
    if (publishBtn) {
        publishBtn.addEventListener('click', publishPost);
    }
    
    // Sair
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            db.logout();
            window.location.href = 'login.html';
        });
    }
    
    // Buscar pessoas
    const searchBtn = document.getElementById('searchBtn');
    if (searchBtn) {
        searchBtn.addEventListener('click', searchUsers);
        document.getElementById('searchInput')?.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') searchUsers();
        });
    }
    
    // Postar recado
    const postScrapBtn = document.getElementById('postScrapBtn');
    if (postScrapBtn) {
        postScrapBtn.addEventListener('click', postScrap);
    }
    
    // Criar comunidade
    const createCommunityBtn = document.getElementById('createCommunityBtn');
    if (createCommunityBtn) {
        createCommunityBtn.addEventListener('click', createCommunity);
    }
}

function publishPost() {
    const content = document.getElementById('postContent').value.trim();
    if (content) {
        db.addPost(currentUser.id, content);
        document.getElementById('postContent').value = '';
        loadFeed();
        
        // Atualizar contador de posts
        const userPosts = db.getUserPosts(currentUser.id);
        document.getElementById('postCount').textContent = userPosts.length;
    }
}

function loadFeed() {
    const feedContainer = document.getElementById('feedPosts');
    if (!feedContainer) return;
    
    const feed = db.getFeed();
    
    if (feed.length === 0) {
        feedContainer.innerHTML = '<div class="post-card"><p>Nenhuma publicação no feed. Comece a seguir amigos para ver as novidades!</p></div>';
        return;
    }
    
    feedContainer.innerHTML = feed.map(post => `
        <div class="post-card">
            <div class="post-header">
                <div class="post-avatar">${post.authorName.charAt(0)}</div>
                <div class="post-author">
                    <h4>${post.authorName}</h4>
                    <small>@${post.authorUsername}</small>
                </div>
                <div class="post-date">${formatDate(post.createdAt)}</div>
            </div>
            <div class="post-content">
                <p>${escapeHtml(post.content)}</p>
            </div>
            <div class="post-actions">
                <button class="like-btn" onclick="likePost(${post.id})">
                    ❤️ ${post.likeCount} curtidas
                </button>
                <button class="comment-btn">💬 Comentar</button>
            </div>
        </div>
    `).join('');
}

function likePost(postId) {
    db.likePost(postId, currentUser.id);
    loadFeed();
}

function loadFriends() {
    const friends = db.getFriends(currentUser.id);
    const requests = db.getFriendRequests(currentUser.id);
    
    const friendsContainer = document.getElementById('friendsList');
    const requestsContainer = document.getElementById('friendRequests');
    
    if (friendsContainer) {
        if (friends.length === 0) {
            friendsContainer.innerHTML = '<p>Você ainda não tem amigos. Adicione pessoas para se conectar!</p>';
        } else {
            friendsContainer.innerHTML = friends.map(friend => `
                <div class="friend-card">
                    <div class="friend-avatar">${friend.avatar || '👤'}</div>
                    <h4>${friend.fullName}</h4>
                    <p>@${friend.username}</p>
                </div>
            `).join('');
        }
    }
    
    if (requestsContainer) {
        if (requests.length === 0) {
            requestsContainer.innerHTML = '<p>Nenhuma solicitação de amizade pendente.</p>';
        } else {
            requestsContainer.innerHTML = requests.map(req => `
                <div class="friend-card">
                    <div class="friend-avatar">${req.user.avatar || '👤'}</div>
                    <h4>${req.user.fullName}</h4>
                    <p>@${req.user.username}</p>
                    <div class="friend-actions">
                        <button class="btn-accept" onclick="acceptFriendRequest(${req.id})">Aceitar</button>
                        <button class="btn-reject">Recusar</button>
                    </div>
                </div>
            `).join('');
        }
    }
}

function acceptFriendRequest(friendshipId) {
    db.acceptFriendRequest(friendshipId);
    loadFriends();
}

function loadCommunities() {
    const userCommunities = db.getUserCommunities(currentUser.id);
    const allCommunities = db.getCommunities();
    
    const container = document.getElementById('communitiesList');
    if (container) {
        if (allCommunities.length === 0) {
            container.innerHTML = '<p>Nenhuma comunidade ainda. Crie a primeira!</p>';
        } else {
            container.innerHTML = allCommunities.map(community => {
                const isMember = community.members.includes(currentUser.id);
                return `
                    <div class="community-card" onclick="joinCommunity(${community.id})">
                        <h3>🏘️ ${escapeHtml(community.name)}</h3>
                        <p>${community.members.length} membros</p>
                        ${!isMember ? '<small>Clique para participar</small>' : '<small>✅ Membro</small>'}
                    </div>
                `;
            }).join('');
        }
    }
}

function joinCommunity(communityId) {
    db.joinCommunity(communityId, currentUser.id);
    loadCommunities();
}

function createCommunity() {
    const nameInput = document.getElementById('newCommunityName');
    const name = nameInput.value.trim();
    
    if (name) {
        db.createCommunity(name, currentUser.id);
        nameInput.value = '';
        loadCommunities();
        loadTopCommunities();
        alert('Comunidade criada com sucesso!');
    }
}

function loadTopCommunities() {
    const communities = db.getCommunities();
    const topCommunities = [...communities].sort((a, b) => b.members.length - a.members.length).slice(0, 5);
    
    const container = document.getElementById('topCommunities');
    if (container) {
        container.innerHTML = topCommunities.map(c => `<li>🏘️ ${escapeHtml(c.name)} (${c.members.length})</li>`).join('');
    }
}

function searchUsers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const users = db.getUsers();
    const currentUserFriends = db.getFriends(currentUser.id);
    const friendIds = currentUserFriends.map(f => f.id);
    
    const results = users.filter(user => 
        user.id !== currentUser.id &&
        (user.fullName.toLowerCase().includes(searchTerm) || 
         user.username.toLowerCase().includes(searchTerm))
    );
    
    const container = document.getElementById('searchResults');
    if (results.length === 0) {
        container.innerHTML = '<p>Nenhum usuário encontrado.</p>';
    } else {
        container.innerHTML = results.map(user => `
            <div class="result-card">
                <div class="result-avatar">${user.avatar || '👤'}</div>
                <div class="result-info">
                    <h4>${user.fullName}</h4>
                    <p>@${user.username}</p>
                    <small>${user.city || 'Cidade não informada'}</small>
                </div>
                ${!friendIds.includes(user.id) ? 
                    `<button class="btn-add-friend" onclick="sendFriendRequest(${user.id})">Adicionar amigo</button>` :
                    '<span>✅ Amigo</span>'
                }
            </div>
        `).join('');
    }
}

function sendFriendRequest(userId) {
    db.sendFriendRequest(currentUser.id, userId);
    alert('Solicitação de amizade enviada!');
    searchUsers(); // Recarregar busca
}

function resetSearch() {
    document.getElementById('searchInput').value = '';
    document.getElementById('searchResults').innerHTML = '';
}

function loadScraps() {
    const scraps = db.getScraps(currentUser.id);
    const container = document.getElementById('scrapsList');
    
    if (container) {
        if (scraps.length === 0) {
            container.innerHTML = '<p>Nenhum recado ainda. Seja o primeiro a deixar um recado!</p>';
        } else {
            container.innerHTML = scraps.map(scrap => `
                <div class="scrap-card">
                    <div class="scrap-header">
                        <span class="scrap-author">${scrap.fromUser.fullName} (@${scrap.fromUser.username})</span>
                        <span class="scrap-date">${formatDate(scrap.createdAt)}</span>
                    </div>
                    <p>${escapeHtml(scrap.message)}</p>
                </div>
            `).join('');
        }
    }
}

function postScrap() {
    const message = document.getElementById('scrapMessage').value.trim();
    if (message) {
        db.addScrap(currentUser.id, currentUser.id, message);
        document.getElementById('scrapMessage').value = '';
        loadScraps();
        alert('Recado postado!');
    }
}

// Funções utilitárias
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Agora mesmo';
    if (minutes < 60) return `${minutes} minutos atrás`;
    if (hours < 24) return `${hours} horas atrás`;
    if (days < 7) return `${days} dias atrás`;
    return date.toLocaleDateString('pt-BR');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}