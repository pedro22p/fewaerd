document.addEventListener('DOMContentLoaded', function() {
    // 1. Inicializar o Firebase (Use as suas chaves aqui)
    const firebaseConfig = {
        apiKey: "AIzaSyC4PlbThjanYn-nfUb2O6vfkEYGuK9pNjg",
        authDomain: "://firebaseapp.com",
        projectId: "feweard",
        storageBucket: "feweard.firebasestorage.app",
        messagingSenderId: "493521185788",
        appId: "1:493521185788:web:a059f8b756e2141093e079"
    };
    
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const auth = firebase.auth();
    const db = firebase.firestore();

    // Lógica das Tabs (Seu código original)
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });

    // --- FORMULÁRIO DE CADASTRO ---
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regSenha').value;
            const fullName = document.getElementById('regNome').value;
            const username = document.getElementById('regUsuario').value;

            if (password !== document.getElementById('regConfirmaSenha').value) {
                alert('As senhas não coincidem!');
                return;
            }

            // Criar conta no Firebase Auth
            auth.createUserWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    // Salvar dados extras (nome, usuário) no Firestore
                    return db.collection("usuarios").doc(userCredential.user.uid).set({
                        fullName: fullName,
                        username: username,
                        email: email,
                        profession: document.getElementById('regProfissao').value,
                        createdAt: new Date()
                    });
                })
                .then(() => {
                    alert('Conta criada com sucesso!');
                    window.location.href = 'home.html';
                })
                .catch((error) => {
                    alert('Erro ao cadastrar: ' + error.message);
                });
        });
    }

    // --- FORMULÁRIO DE LOGIN ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('loginUsername').value; // No Firebase usa email
            const password = document.getElementById('loginPassword').value;

            auth.signInWithEmailAndPassword(email, password)
                .then(() => {
                    window.location.href = 'home.html';
                })
                .catch((error) => {
                    alert('Email ou senha incorretos!');
                });
        });
    }
});
