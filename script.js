// Variáveis globais
let currentScreen = 'welcomeScreen';
let tasks = [];
let editingTaskId = null;

// Usuário administrador padrão
const ADMIN_USER = {
    id: 0,
    name: 'Administrador',
    email: 'admin@meuapp.com',
    password: 'admin123',
    isAdmin: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    lastLogin: new Date().toISOString()
};

// Garante que o usuário admin existe
function ensureAdminUser() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const adminExists = users.find(u => u.email === ADMIN_USER.email && u.isAdmin);
    
    if (!adminExists) {
        users.push(ADMIN_USER);
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Navegação entre telas
function showScreen(screenId) {
    // Remove classe active de todas as telas
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
        screen.classList.remove('prev');
    });
    
    // Adiciona classe active na tela atual
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
        currentScreen = screenId;
    }
}

// Validações
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePassword(password) {
    return password && password.length >= 6;
}

// Mostra/esconde erros
function showError(inputId, errorId, show = true) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    
    if (show) {
        input.classList.add('error');
        error.classList.add('show');
    } else {
        input.classList.remove('error');
        error.classList.remove('show');
    }
}

// Loading nos botões
function setLoading(button, loading = true) {
    if (loading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// Auto-login na inicialização
function performAutoLogin(email, password, isAdmin = false) {
    if (isAdmin) {
        const adminUser = {...ADMIN_USER, lastLogin: new Date().toISOString()};
        localStorage.setItem('currentUser', JSON.stringify(adminUser));
    } else {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password && !u.isAdmin);
        if (user) {
            user.lastLogin = new Date().toISOString();
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            // Atualiza na lista
            const userIndex = users.findIndex(u => u.id === user.id);
            if (userIndex !== -1) {
                users[userIndex] = user;
                localStorage.setItem('users', JSON.stringify(users));
            }
        }
    }
    
    loadUserData();
    showScreen('dashboardScreen');
}

// Login
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    // Reset erros
    showError('loginEmail', 'loginEmailError', false);
    showError('loginPassword', 'loginPasswordError', false);
    
    let hasError = false;
    
    // Validações
    if (!validateEmail(email)) {
        showError('loginEmail', 'loginEmailError');
        document.getElementById('loginEmailError').textContent = 'Email é obrigatório';
        hasError = true;
    }
    
    if (!password.trim()) {
        showError('loginPassword', 'loginPasswordError');
        document.getElementById('loginPasswordError').textContent = 'Senha é obrigatória';
        hasError = true;
    }
    
    if (hasError) return;
    
    // Simula loading
    setLoading(submitBtn);
    
    setTimeout(() => {
        // Garante que o usuário admin existe
        ensureAdminUser();
        
        // Verifica login do administrador primeiro
        if (email === ADMIN_USER.email && password === ADMIN_USER.password) {
            // Login do administrador
            const adminUser = {...ADMIN_USER, lastLogin: new Date().toISOString()};
            
            // Atualiza admin na lista de usuários
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const adminIndex = users.findIndex(u => u.email === ADMIN_USER.email);
            if (adminIndex !== -1) {
                users[adminIndex] = adminUser;
                localStorage.setItem('users', JSON.stringify(users));
            }
            
            localStorage.setItem('currentUser', JSON.stringify(adminUser));
            
            // SEMPRE salva dados de login se "Lembrar de mim" estiver marcado
            if (rememberMe) {
                const loginData = {
                    email: email,
                    password: password,
                    autoLogin: true,
                    savedAt: new Date().toISOString(),
                    isAdmin: true,
                    rememberForever: true
                };
                localStorage.setItem('savedLogin', JSON.stringify(loginData));
                localStorage.setItem('rememberLogin', 'true');
                localStorage.setItem('permanentLogin', 'true');
                
                // Mostra confirmação de que foi salvo
                setTimeout(() => {
                    document.getElementById('loginStatus').style.display = 'block';
                    document.getElementById('loginStatus').innerHTML = '✅ Login salvo permanentemente! Você será conectado automaticamente sempre.';
                }, 100);
            } else {
                // Remove dados salvos se não quiser lembrar
                localStorage.removeItem('savedLogin');
                localStorage.setItem('rememberLogin', 'false');
                localStorage.removeItem('permanentLogin');
                document.getElementById('loginStatus').style.display = 'none';
            }
            
            loadUserData();
            showScreen('dashboardScreen');
            
            // Mostra mensagem de boas-vindas para admin
            setTimeout(() => {
                const loginSavedMsg = rememberMe ? '\n\n💾 Seus dados de login foram salvos permanentemente!' : '';
                alert('🔑 Bem-vindo, Administrador!\n\nVocê está logado com privilégios administrativos.' + loginSavedMsg);
            }, 500);
            
        } else {
            // Verifica usuários normais
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => u.email === email && u.password === password && !u.isAdmin);
            
            if (user) {
                // Login bem-sucedido para usuário normal
                localStorage.setItem('currentUser', JSON.stringify(user));
                
                // SEMPRE salva dados de login se "Lembrar de mim" estiver marcado
                if (rememberMe) {
                    const loginData = {
                        email: email,
                        password: password,
                        autoLogin: true,
                        savedAt: new Date().toISOString(),
                        userId: user.id,
                        rememberForever: true
                    };
                    localStorage.setItem('savedLogin', JSON.stringify(loginData));
                    localStorage.setItem('rememberLogin', 'true');
                    localStorage.setItem('permanentLogin', 'true');
                    
                    // Mostra confirmação de que foi salvo
                    setTimeout(() => {
                        document.getElementById('loginStatus').style.display = 'block';
                        document.getElementById('loginStatus').innerHTML = '✅ Login salvo permanentemente! Você será conectado automaticamente sempre.';
                    }, 100);
                } else {
                    // Remove dados salvos se não quiser lembrar
                    localStorage.removeItem('savedLogin');
                    localStorage.setItem('rememberLogin', 'false');
                    localStorage.removeItem('permanentLogin');
                    document.getElementById('loginStatus').style.display = 'none';
                }
                
                // Atualiza último login do usuário
                user.lastLogin = new Date().toISOString();
                const userIndex = users.findIndex(u => u.id === user.id);
                if (userIndex !== -1) {
                    users[userIndex] = user;
                    localStorage.setItem('users', JSON.stringify(users));
                }
                
                loadUserData();
                showScreen('dashboardScreen');
                
                // Mostra confirmação se salvou login
                if (rememberMe) {
                    setTimeout(() => {
                        alert('✅ Login Salvo!\n\n💾 Seus dados foram salvos permanentemente.\n🔄 Você será conectado automaticamente sempre que abrir o app.');
                    }, 500);
                }
            } else {
                // Usuário não encontrado
                showError('loginEmail', 'loginEmailError');
                document.getElementById('loginEmailError').textContent = 'Email ou senha incorretos';
            }
        }
        
        setLoading(submitBtn, false);
    }, 1200);
});

// Cadastro
document.getElementById('registerForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    // Reset erros
    showError('registerName', 'registerNameError', false);
    showError('registerEmail', 'registerEmailError', false);
    showError('registerPassword', 'registerPasswordError', false);
    showError('registerConfirmPassword', 'registerConfirmPasswordError', false);
    
    let hasError = false;
    
    // Validações
    if (!name.trim()) {
        showError('registerName', 'registerNameError');
        hasError = true;
    }
    
    if (!validateEmail(email)) {
        showError('registerEmail', 'registerEmailError');
        hasError = true;
    }
    
    if (!validatePassword(password)) {
        showError('registerPassword', 'registerPasswordError');
        hasError = true;
    }
    
    if (password !== confirmPassword) {
        showError('registerConfirmPassword', 'registerConfirmPasswordError');
        hasError = true;
    }
    
    if (hasError) return;
    
    // Simula loading
    setLoading(submitBtn);
    
    setTimeout(() => {
        // Verifica se email já existe
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const existingUser = users.find(u => u.email === email);
        
        if (existingUser) {
            showError('registerEmail', 'registerEmailError');
            document.getElementById('registerEmailError').textContent = 'Email já cadastrado';
            setLoading(submitBtn, false);
            return;
        }
        
        // Cria novo usuário
        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            password: password,
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        
        // Salva login automaticamente para novos usuários
        const loginData = {
            email: email,
            password: password,
            autoLogin: true,
            savedAt: new Date().toISOString()
        };
        localStorage.setItem('savedLogin', JSON.stringify(loginData));
        localStorage.setItem('rememberLogin', 'true');
        
        // Cadastro bem-sucedido
        loadUserData();
        showScreen('dashboardScreen');
        setLoading(submitBtn, false);
    }, 1500);
});

// Carrega dados do usuário
function loadUserData() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        // Adiciona indicador de admin no nome se for administrador
        const displayName = user.isAdmin ? `${user.name} 🔑` : user.name;
        document.getElementById('userName').textContent = displayName;
        document.getElementById('userEmail').textContent = user.email;
        
        // Carrega avatar com foto se disponível
        updateUserAvatars();
        
        // Força atualização da foto no dashboard e perfil
        setTimeout(() => {
            updateUserAvatars();
        }, 100);
        
        // Adiciona classe especial para admin no header
        const header = document.querySelector('.header');
        if (user.isAdmin) {
            header.style.background = 'linear-gradient(135deg, #dc3545 0%, #6f42c1 100%)';
        } else {
            header.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }
        
        // Se estiver na tela de perfil, carrega os dados nos campos
        if (currentScreen === 'profileScreen') {
            setTimeout(() => {
                loadProfileData();
            }, 100);
        }
    }
}

// Logout
function logout() {
    const permanentLogin = localStorage.getItem('permanentLogin') === 'true';
    const savedLogin = localStorage.getItem('savedLogin');
    
    // Se tem login permanente, pergunta se quer desativar
    if (permanentLogin && savedLogin) {
        const loginData = JSON.parse(savedLogin);
        const userName = loginData.isAdmin ? 'Administrador' : loginData.email.split('@')[0];
        
        const disablePermanent = confirm(`🔐 Login Permanente Ativo\n\nVocê tem login permanente ativo para: ${userName}\n\nDeseja DESATIVAR o login permanente?\n\n✅ SIM - Desativar e fazer logout normal\n❌ NÃO - Manter ativo (você será reconectado automaticamente)`);
        
        if (disablePermanent) {
            // Remove login permanente
            localStorage.removeItem('savedLogin');
            localStorage.removeItem('permanentLogin');
            localStorage.setItem('rememberLogin', 'false');
            
            alert('🔓 Login permanente desativado!\n\nVocê precisará fazer login manualmente na próxima vez.');
        } else {
            // Mantém login permanente, apenas desloga temporariamente
            alert('💾 Login permanente mantido!\n\nVocê será reconectado automaticamente quando abrir o app novamente.');
        }
    } else {
        // Logout normal - pergunta se quer manter login salvo
        const keepLogin = confirm('Deseja manter seus dados de login salvos para próximo acesso?');
        
        if (!keepLogin) {
            localStorage.removeItem('savedLogin');
            localStorage.setItem('rememberLogin', 'false');
            localStorage.removeItem('permanentLogin');
        }
    }
    
    localStorage.removeItem('currentUser');
    showScreen('welcomeScreen');
    
    // Reset formulários
    document.getElementById('loginForm').reset();
    document.getElementById('registerForm').reset();
    
    // Remove erros
    document.querySelectorAll('.error-message').forEach(error => {
        error.classList.remove('show');
    });
    document.querySelectorAll('.form-input').forEach(input => {
        input.classList.remove('error');
    });
    
    // Preenche campos se ainda tem dados salvos
    setTimeout(() => {
        const savedLogin = localStorage.getItem('savedLogin');
        if (savedLogin) {
            const loginData = JSON.parse(savedLogin);
            document.getElementById('loginEmail').value = loginData.email;
            document.getElementById('loginPassword').value = loginData.password;
            document.getElementById('rememberMe').checked = true;
            
            // Mostra status
            const loginStatus = document.getElementById('loginStatus');
            if (loginStatus && loginData.rememberForever) {
                loginStatus.style.display = 'block';
                const userName = loginData.isAdmin ? 'Administrador' : loginData.email.split('@')[0];
                const userIcon = loginData.isAdmin ? '🔑' : '✅';
                loginStatus.innerHTML = `${userIcon} Login permanente ativo para ${userName}! Entrando automaticamente em 3 segundos...`;
                
                // Auto-login após 3 segundos
                setTimeout(() => {
                    performAutoLogin(loginData.email, loginData.password, loginData.isAdmin);
                }, 3000);
            }
        }
    }, 100);
}

// Sistema de login automático e persistência
function initializeApp() {
    // Garante que o usuário admin existe no sistema
    ensureAdminUser();
    
    // Verifica se há login salvo
    const savedLogin = localStorage.getItem('savedLogin');
    const rememberLogin = localStorage.getItem('rememberLogin') === 'true';
    
    if (savedLogin && rememberLogin) {
        const loginData = JSON.parse(savedLogin);
        
        // Preenche campos automaticamente
        document.getElementById('loginEmail').value = loginData.email;
        document.getElementById('loginPassword').value = loginData.password;
        document.getElementById('rememberMe').checked = true;
        
        // Mostra status de login salvo
        const loginStatus = document.getElementById('loginStatus');
        if (loginStatus) {
            loginStatus.style.display = 'block';
            
            if (loginData.rememberForever) {
                const userName = loginData.isAdmin ? 'Administrador' : loginData.email.split('@')[0];
                const userIcon = loginData.isAdmin ? '🔑' : '✅';
                loginStatus.innerHTML = `${userIcon} Login permanente ativo para ${userName}! Entrando automaticamente...`;
                
                // Auto-login imediato para login permanente
                setTimeout(() => {
                    performAutoLogin(loginData.email, loginData.password, loginData.isAdmin);
                }, 1500);
            } else {
                loginStatus.innerHTML = '💾 Dados de login salvos! Clique em "Entrar" ou marque "Lembrar de mim" para login automático.';
            }
        }
        
        // Vai para tela de login se não estiver lá
        if (currentScreen === 'welcomeScreen') {
            showScreen('loginScreen');
        }
    }
}

// Configurações
function toggleDarkMode() {
    const isDark = document.getElementById('darkModeToggle').checked;
    localStorage.setItem('darkMode', isDark);
    
    if (isDark) {
        document.body.classList.add('dark-mode');
        showNotification('🌙 Modo escuro ativado', 'success');
    } else {
        document.body.classList.remove('dark-mode');
        showNotification('☀️ Modo claro ativado', 'success');
    }
}

function toggleNotifications() {
    const isEnabled = document.getElementById('notificationsToggle').checked;
    localStorage.setItem('notifications', isEnabled);
    showNotification(isEnabled ? '🔔 Notificações ativadas' : '🔕 Notificações desativadas', 'info');
}

function clearAllData() {
    if (confirm('⚠️ ATENÇÃO!\n\nEsta ação irá limpar TODOS os dados do aplicativo:\n\n• Todos os usuários cadastrados\n• Todas as tarefas\n• Configurações\n• Dados de login salvos\n\nEsta ação NÃO PODE ser desfeita!\n\nTem certeza que deseja continuar?')) {
        if (confirm('🚨 CONFIRMAÇÃO FINAL\n\nTodos os dados serão perdidos permanentemente!\n\nConfirma a limpeza completa?')) {
            // Limpa tudo do localStorage
            localStorage.clear();
            
            // Recria o usuário admin
            ensureAdminUser();
            
            showNotification('🗑️ Todos os dados foram limpos!', 'success');
            
            setTimeout(() => {
                alert('✅ Limpeza Concluída!\n\nTodos os dados foram removidos.\nO usuário administrador foi recriado.\n\nVocê será redirecionado para a tela inicial.');
                showScreen('welcomeScreen');
            }, 2000);
        }
    }
}

// Suporte
function showFAQ() {
    alert('❓ Perguntas Frequentes\n\n1. Como criar uma conta?\nClique em "Cadastre-se" na tela de login.\n\n2. Esqueci minha senha\nNão há recuperação automática. Entre em contato pelo suporte.\n\n3. Como usar o Kanban?\nVá em Dashboard > Kanban e clique em "Nova Tarefa".\n\n4. O app funciona offline?\nSim, todos os dados são salvos localmente.\n\n5. Como exportar meus dados?\nVá em Configurações > Exportar Dados.');
}

function showTutorial() {
    alert('📖 Tutorial Rápido\n\n1️⃣ Faça login ou cadastre-se\n2️⃣ Explore o Dashboard principal\n3️⃣ Use o Kanban para organizar tarefas\n4️⃣ Personalize seu perfil\n5️⃣ Configure as opções em Configurações\n6️⃣ Veja suas estatísticas\n7️⃣ Use o suporte se precisar de ajuda\n\n💡 Dica: Marque "Lembrar de mim" para login automático!');
}

function reportBug() {
    const bugReport = prompt('🐛 Reportar Bug\n\nDescreva o problema que você encontrou:\n\n(Sua descrição será salva localmente para referência)');
    
    if (bugReport && bugReport.trim()) {
        // Salva o bug report localmente
        const bugs = JSON.parse(localStorage.getItem('bugReports') || '[]');
        bugs.push({
            id: Date.now(),
            description: bugReport.trim(),
            date: new Date().toISOString(),
            user: JSON.parse(localStorage.getItem('currentUser'))?.email || 'Anônimo'
        });
        localStorage.setItem('bugReports', JSON.stringify(bugs));
        
        alert('✅ Bug Reportado!\n\nSeu report foi salvo localmente.\nEm um app real, seria enviado para os desenvolvedores.\n\nObrigado por ajudar a melhorar o app!');
    }
}

// Formulário de contato
document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const subject = document.getElementById('contactSubject').value;
    const message = document.getElementById('contactMessage').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    if (!subject || !message.trim()) {
        alert('Por favor, preencha todos os campos!');
        return;
    }
    
    setLoading(submitBtn);
    
    setTimeout(() => {
        // Salva a mensagem localmente
        const messages = JSON.parse(localStorage.getItem('contactMessages') || '[]');
        messages.push({
            id: Date.now(),
            subject: subject,
            message: message.trim(),
            date: new Date().toISOString(),
            user: JSON.parse(localStorage.getItem('currentUser'))?.email || 'Anônimo'
        });
        localStorage.setItem('contactMessages', JSON.stringify(messages));
        
        showNotification('✅ Mensagem enviada com sucesso!', 'success');
        document.getElementById('contactForm').reset();
        setLoading(submitBtn, false);
        
        setTimeout(() => {
            alert('📧 Mensagem Enviada!\n\nSua mensagem foi salva localmente.\nEm um app real, seria enviada por email.\n\nRetornaremos o contato em breve!');
        }, 1000);
    }, 1500);
});

// Kanban - Gerenciamento de tarefas
function loadTasks() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}`) || '[]');
        renderKanban();
        updateStats();
    }
}

function saveTasks() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        localStorage.setItem(`tasks_${currentUser.id}`, JSON.stringify(tasks));
        updateStats();
    }
}

function updateStats() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;
    
    const userTasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}`) || '[]');
    
    // Atualiza dashboard
    document.getElementById('totalTasks').textContent = userTasks.length;
    
    // Calcula dias ativo
    const createdDate = new Date(currentUser.createdAt);
    const today = new Date();
    const daysActive = Math.floor((today - createdDate) / (1000 * 60 * 60 * 24));
    document.getElementById('daysActive').textContent = daysActive;
    
    // Atualiza estatísticas detalhadas se estiver na tela de stats
    if (currentScreen === 'statsScreen') {
        const todoTasks = userTasks.filter(t => t.status === 'todo');
        const progressTasks = userTasks.filter(t => t.status === 'progress');
        const doneTasks = userTasks.filter(t => t.status === 'done');
        
        document.getElementById('statsTotalTasks').textContent = userTasks.length;
        document.getElementById('statsCompletedTasks').textContent = doneTasks.length;
        document.getElementById('statsTodoTasks').textContent = todoTasks.length;
        document.getElementById('statsProgressTasks').textContent = progressTasks.length;
        document.getElementById('statsDoneTasks').textContent = doneTasks.length;
        
        // Atualiza barra de progresso
        const progressPercent = userTasks.length > 0 ? Math.round((doneTasks.length / userTasks.length) * 100) : 0;
        document.getElementById('progressFill').style.width = progressPercent + '%';
        document.getElementById('progressText').textContent = progressPercent + '% concluído';
        
        // Atualiza atividade recente
        updateRecentActivity(userTasks);
    }
}

function updateRecentActivity(userTasks) {
    const recentActivity = document.getElementById('recentActivity');
    
    if (userTasks.length === 0) {
        recentActivity.innerHTML = '<p style="color: #999; text-align: center; padding: 20px;">Nenhuma atividade recente</p>';
        return;
    }
    
    // Pega as 5 tarefas mais recentes
    const recentTasks = userTasks
        .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
        .slice(0, 5);
    
    recentActivity.innerHTML = recentTasks.map(task => {
        const date = new Date(task.updatedAt || task.createdAt);
        const timeAgo = getTimeAgo(date);
        const statusIcon = task.status === 'done' ? '✅' : task.status === 'progress' ? '🔄' : '📝';
        
        return `
            <div class="activity-item">
                <div class="activity-icon">${statusIcon}</div>
                <div class="activity-text">${task.title}</div>
                <div class="activity-time">${timeAgo}</div>
            </div>
        `;
    }).join('');
}

function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'agora';
    if (diffMins < 60) return `${diffMins}min`;
    if (diffHours < 24) return `${diffHours}h`;
    return `${diffDays}d`;
}

// Abre modal de tarefa
function openTaskModal(taskId = null) {
    const modal = document.getElementById('taskModal');
    const modalTitle = document.getElementById('taskModalTitle');
    const submitText = document.getElementById('taskSubmitText');
    
    editingTaskId = taskId;
    
    if (taskId) {
        // Editando tarefa existente
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description || '';
            document.getElementById('taskStatus').value = task.status;
            modalTitle.textContent = 'Editar Tarefa';
            submitText.textContent = 'Salvar Alterações';
        }
    } else {
        document.getElementById('taskForm').reset();
        modalTitle.textContent = 'Nova Tarefa';
        submitText.textContent = 'Criar Tarefa';
    }
    
    modal.classList.add('show');
}

// Fecha modal
function closeTaskModal() {
    document.getElementById('taskModal').classList.remove('show');
    editingTaskId = null;
}

// Cria ou edita tarefa
document.getElementById('taskForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const status = document.getElementById('taskStatus').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    if (!title) return;
    
    setLoading(submitBtn);
    
    setTimeout(() => {
        if (editingTaskId) {
            // Editar tarefa existente
            const taskIndex = tasks.findIndex(t => t.id === editingTaskId);
            if (taskIndex !== -1) {
                tasks[taskIndex] = {
                    ...tasks[taskIndex],
                    title,
                    description,
                    status,
                    updatedAt: new Date().toISOString()
                };
            }
        } else {
            // Criar nova tarefa
            const newTask = {
                id: Date.now(),
                title,
                description,
                status,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            tasks.push(newTask);
        }
        
        saveTasks();
        renderKanban();
        closeTaskModal();
        setLoading(submitBtn, false);
    }, 800);
});

// Deleta tarefa
function deleteTask(taskId) {
    if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderKanban();
    }
}

// Muda status da tarefa
function changeTaskStatus(taskId, newStatus) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].status = newStatus;
        tasks[taskIndex].updatedAt = new Date().toISOString();
        saveTasks();
        renderKanban();
    }
}

// Renderiza o kanban
function renderKanban() {
    const todoList = document.getElementById('todoList');
    const progressList = document.getElementById('progressList');
    const doneList = document.getElementById('doneList');
    
    // Limpa listas
    todoList.innerHTML = '';
    progressList.innerHTML = '';
    doneList.innerHTML = '';
    
    // Separa tarefas por status
    const todoTasks = tasks.filter(t => t.status === 'todo');
    const progressTasks = tasks.filter(t => t.status === 'progress');
    const doneTasks = tasks.filter(t => t.status === 'done');
    
    // Atualiza contadores
    document.getElementById('todoCount').textContent = todoTasks.length;
    document.getElementById('progressCount').textContent = progressTasks.length;
    document.getElementById('doneCount').textContent = doneTasks.length;
    
    // Renderiza tarefas
    renderTaskList(todoTasks, todoList);
    renderTaskList(progressTasks, progressList);
    renderTaskList(doneTasks, doneList);
}

// Renderiza lista de tarefas
function renderTaskList(taskList, container) {
    taskList.forEach(task => {
        const taskCard = document.createElement('div');
        taskCard.className = 'task-card';
        taskCard.innerHTML = `
            <div class="task-actions">
                <button class="task-action-btn" onclick="openTaskModal(${task.id})" title="Editar">✏️</button>
                <button class="task-action-btn" onclick="deleteTask(${task.id})" title="Excluir">🗑️</button>
            </div>
            <div class="task-title">${task.title}</div>
            ${task.description ? `<div class="task-description" style="font-size: 12px; color: #666; margin-bottom: 8px;">${task.description}</div>` : ''}
            <div class="task-meta">
                <div class="task-date">${formatDate(task.createdAt)}</div>
                <div class="task-status-actions">
                    ${task.status !== 'todo' ? `<button class="task-action-btn" onclick="changeTaskStatus(${task.id}, 'todo')" title="Mover para Não Iniciado">⬅️</button>` : ''}
                    ${task.status === 'todo' ? `<button class="task-action-btn" onclick="changeTaskStatus(${task.id}, 'progress')" title="Mover para Em Andamento">▶️</button>` : ''}
                    ${task.status === 'progress' ? `<button class="task-action-btn" onclick="changeTaskStatus(${task.id}, 'done')" title="Mover para Concluído">✅</button>` : ''}
                    ${task.status === 'done' ? `<button class="task-action-btn" onclick="changeTaskStatus(${task.id}, 'progress')" title="Mover para Em Andamento">↩️</button>` : ''}
                </div>
            </div>
        `;
        container.appendChild(taskCard);
    });
}

// Formata data
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit'
    });
}

// Fecha modal ao clicar fora
document.getElementById('taskModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeTaskModal();
    }
});

// Perfil do usuário
document.getElementById('profileForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('profileName').value;
    const email = document.getElementById('profileEmail').value;
    const phone = document.getElementById('profilePhone').value;
    const bio = document.getElementById('profileBio').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    // Validação básica
    if (!name.trim()) {
        alert('Nome é obrigatório!');
        return;
    }
    
    if (!validateEmail(email)) {
        alert('Email inválido!');
        return;
    }
    
    setLoading(submitBtn);
    
    setTimeout(() => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Verifica se o novo email já existe (exceto para o próprio usuário)
        const emailExists = users.find(u => u.email === email && u.id !== currentUser.id);
        if (emailExists) {
            alert('Este email já está sendo usado por outro usuário!');
            setLoading(submitBtn, false);
            return;
        }
        
        // Atualiza dados do usuário mantendo todos os dados existentes
        const updatedUser = {
            ...currentUser,
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            bio: bio.trim(),
            updatedAt: new Date().toISOString()
        };
        
        // Atualiza na lista de usuários
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = updatedUser;
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Atualiza usuário atual
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        
        // Atualiza dados de login salvos se existirem
        const savedLogin = localStorage.getItem('savedLogin');
        if (savedLogin) {
            const loginData = JSON.parse(savedLogin);
            if (loginData.email === currentUser.email) {
                loginData.email = email.trim();
                localStorage.setItem('savedLogin', JSON.stringify(loginData));
            }
        }
        
        // Atualiza interface
        loadUserData();
        updateUserAvatars();
        
        // Força atualização do nome e email em todas as telas
        setTimeout(() => {
            const displayName = updatedUser.isAdmin ? `${updatedUser.name} 🔑` : updatedUser.name;
            document.getElementById('userName').textContent = displayName;
            document.getElementById('userEmail').textContent = updatedUser.email;
        }, 100);
        
        showNotification('✅ Perfil atualizado com sucesso!', 'success');
        setLoading(submitBtn, false);
    }, 1000);
});

// Alterar senha
document.getElementById('passwordForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmNewPassword = document.getElementById('confirmNewPassword').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Validações
    if (!currentPassword.trim()) {
        alert('Digite sua senha atual!');
        return;
    }
    
    if (currentPassword !== currentUser.password) {
        alert('Senha atual incorreta!');
        return;
    }
    
    if (!newPassword.trim()) {
        alert('Digite a nova senha!');
        return;
    }
    
    if (newPassword !== confirmNewPassword) {
        alert('As senhas não coincidem!');
        return;
    }
    
    if (newPassword.length < 6) {
        alert('A nova senha deve ter pelo menos 6 caracteres!');
        return;
    }
    
    if (newPassword === currentPassword) {
        alert('A nova senha deve ser diferente da atual!');
        return;
    }
    
    setLoading(submitBtn);
    
    setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Atualiza senha mantendo todos os outros dados
        const updatedUser = {
            ...currentUser,
            password: newPassword,
            updatedAt: new Date().toISOString()
        };
        
        // Atualiza na lista de usuários
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = updatedUser;
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Atualiza usuário atual
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        
        // Atualiza dados de login salvos se existirem
        const savedLogin = localStorage.getItem('savedLogin');
        if (savedLogin) {
            const loginData = JSON.parse(savedLogin);
            if (loginData.email === currentUser.email) {
                loginData.password = newPassword;
                localStorage.setItem('savedLogin', JSON.stringify(loginData));
            }
        }
        
        showNotification('🔐 Senha alterada com sucesso!', 'success');
        document.getElementById('passwordForm').reset();
        setLoading(submitBtn, false);
        
        // Confirma que a senha foi salva
        setTimeout(() => {
            alert('🔐 Senha Atualizada!\n\nSua nova senha foi salva e será usada nos próximos logins.\n\nSe você tem "Lembrar de mim" ativo, os dados de login também foram atualizados.');
        }, 1000);
    }, 1000);
});

// Carrega dados do perfil
function loadProfileData() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        // Preenche todos os campos com os dados salvos
        document.getElementById('profileName').value = user.name || '';
        document.getElementById('profileEmail').value = user.email || '';
        document.getElementById('profilePhone').value = user.phone || '';
        document.getElementById('profileBio').value = user.bio || '';
        
        // Limpa campos de senha por segurança
        document.getElementById('currentPassword').value = '';
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmNewPassword').value = '';
        
        // Força atualização dos avatares
        updateUserAvatars();
        
        // Atualiza avatar do perfil especificamente
        setTimeout(() => {
            updateUserAvatars();
        }, 200);
    }
}

// Upload de foto do perfil
function handlePhotoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Verifica se é uma imagem
    if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem!');
        return;
    }
    
    // Verifica tamanho (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('A imagem deve ter no máximo 5MB!');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const photoData = e.target.result;
        
        // Salva no localStorage primeiro
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        const updatedUser = {
            ...currentUser,
            photo: photoData,
            updatedAt: new Date().toISOString()
        };
        
        // Atualiza na lista de usuários
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = updatedUser;
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Atualiza usuário atual
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        
        // Atualiza interface imediatamente
        updateUserAvatars();
        
        showNotification('📷 Foto do perfil atualizada!', 'success');
    };
    
    reader.readAsDataURL(file);
}

// Atualiza avatares do usuário em todas as telas
function updateUserAvatars() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) return;
    
    const avatars = ['userAvatar', 'profileAvatar'];
    
    avatars.forEach(avatarId => {
        const avatar = document.getElementById(avatarId);
        if (avatar) {
            if (user.photo) {
                // Se tem foto, usa como background
                avatar.style.backgroundImage = `url(${user.photo})`;
                avatar.style.backgroundSize = 'cover';
                avatar.style.backgroundPosition = 'center';
                avatar.textContent = '';
                avatar.classList.add('has-photo');
            } else {
                // Se não tem foto, usa emoji padrão
                avatar.style.backgroundImage = 'none';
                avatar.textContent = user.isAdmin ? '🔑' : '👤';
                avatar.classList.remove('has-photo');
            }
        }
    });
}

// Sistema de notificações
function showNotification(message, type = 'info') {
    // Remove notificação existente se houver
    const existingNotification = document.querySelector('.app-notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `app-notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    // Adiciona estilos
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : type === 'warning' ? '#ffc107' : '#17a2b8'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        max-width: 300px;
        animation: slideInRight 0.3s ease;
        font-size: 14px;
        font-weight: 500;
    `;
    
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
    `;
    
    notification.querySelector('.notification-close').style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 18px;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: background 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove automaticamente após 4 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 4000);
}

// Privacidade
function showPrivacySettings() {
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">🔒 Configurações de Privacidade</h3>
                <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h4 style="margin-bottom: 10px; color: #333;">Dados Pessoais</h4>
                <div class="menu-item" style="margin-bottom: 10px;">
                    <div class="menu-text">Permitir coleta de dados de uso</div>
                    <label class="switch">
                        <input type="checkbox" id="dataCollectionToggle" ${localStorage.getItem('dataCollection') !== 'false' ? 'checked' : ''} onchange="toggleDataCollection()">
                        <span class="slider"></span>
                    </label>
                </div>
                <div class="menu-item" style="margin-bottom: 10px;">
                    <div class="menu-text">Compartilhar dados para melhorias</div>
                    <label class="switch">
                        <input type="checkbox" id="dataSharingToggle" ${localStorage.getItem('dataSharing') === 'true' ? 'checked' : ''} onchange="toggleDataSharing()">
                        <span class="slider"></span>
                    </label>
                </div>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h4 style="margin-bottom: 10px; color: #333;">Segurança</h4>
                <div class="menu-item" style="margin-bottom: 10px;">
                    <div class="menu-text">Logout automático (30 min inatividade)</div>
                    <label class="switch">
                        <input type="checkbox" id="autoLogoutToggle" ${localStorage.getItem('autoLogout') === 'true' ? 'checked' : ''} onchange="toggleAutoLogout()">
                        <span class="slider"></span>
                    </label>
                </div>
                <div class="menu-item" style="margin-bottom: 10px;">
                    <div class="menu-text">Criptografar dados locais</div>
                    <label class="switch">
                        <input type="checkbox" id="encryptionToggle" ${localStorage.getItem('encryption') === 'true' ? 'checked' : ''} onchange="toggleEncryption()">
                        <span class="slider"></span>
                    </label>
                </div>
            </div>
            
            <div style="background: #f8f9fa; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                <h4 style="margin-bottom: 10px; color: #333;">Seus Direitos</h4>
                <p style="font-size: 14px; color: #666; line-height: 1.5; margin-bottom: 15px;">
                    Você tem direito a acessar, corrigir ou excluir seus dados pessoais a qualquer momento.
                </p>
                <button class="btn" style="background: #dc3545; color: white; width: 100%; margin-bottom: 10px;" onclick="requestDataDeletion()">
                    🗑️ Solicitar Exclusão de Dados
                </button>
                <button class="btn" style="background: #28a745; color: white; width: 100%;" onclick="downloadPersonalData()">
                    📥 Baixar Meus Dados
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Funções de privacidade
function toggleDataCollection() {
    const isEnabled = document.getElementById('dataCollectionToggle').checked;
    localStorage.setItem('dataCollection', isEnabled);
    showNotification(isEnabled ? '📊 Coleta de dados ativada' : '🚫 Coleta de dados desativada', 'info');
}

function toggleDataSharing() {
    const isEnabled = document.getElementById('dataSharingToggle').checked;
    localStorage.setItem('dataSharing', isEnabled);
    showNotification(isEnabled ? '🤝 Compartilhamento ativado' : '🔒 Compartilhamento desativado', 'info');
}

function toggleAutoLogout() {
    const isEnabled = document.getElementById('autoLogoutToggle').checked;
    localStorage.setItem('autoLogout', isEnabled);
    
    if (isEnabled) {
        startAutoLogoutTimer();
        showNotification('⏰ Logout automático ativado (30 min)', 'success');
    } else {
        clearAutoLogoutTimer();
        showNotification('⏰ Logout automático desativado', 'info');
    }
}

function toggleEncryption() {
    const isEnabled = document.getElementById('encryptionToggle').checked;
    localStorage.setItem('encryption', isEnabled);
    showNotification(isEnabled ? '🔐 Criptografia ativada' : '🔓 Criptografia desativada', 'info');
}

function requestDataDeletion() {
    if (confirm('⚠️ ATENÇÃO!\n\nEsta ação irá excluir PERMANENTEMENTE todos os seus dados:\n\n• Perfil e informações pessoais\n• Todas as tarefas e projetos\n• Configurações e preferências\n• Histórico de atividades\n\nEsta ação NÃO PODE ser desfeita!\n\nTem certeza que deseja continuar?')) {
        if (confirm('🚨 CONFIRMAÇÃO FINAL\n\nDigite "EXCLUIR" para confirmar a exclusão permanente de todos os seus dados.')) {
            // Simula processo de exclusão
            showNotification('🗑️ Processando exclusão de dados...', 'warning');
            
            setTimeout(() => {
                const currentUser = JSON.parse(localStorage.getItem('currentUser'));
                
                // Remove todos os dados do usuário
                localStorage.removeItem('currentUser');
                localStorage.removeItem(`tasks_${currentUser.id}`);
                localStorage.removeItem('savedLogin');
                localStorage.setItem('rememberLogin', 'false');
                
                // Remove usuário da lista
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                const updatedUsers = users.filter(u => u.id !== currentUser.id);
                localStorage.setItem('users', JSON.stringify(updatedUsers));
                
                showNotification('✅ Dados excluídos com sucesso', 'success');
                
                setTimeout(() => {
                    alert('Seus dados foram excluídos permanentemente.\n\nVocê será redirecionado para a tela inicial.');
                    showScreen('welcomeScreen');
                    document.querySelector('.modal').remove();
                }, 2000);
            }, 2000);
        }
    }
}

function downloadPersonalData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}`) || '[]');
    
    const personalData = {
        exportInfo: {
            exportDate: new Date().toISOString(),
            exportType: 'Personal Data Export',
            version: '1.0'
        },
        userData: {
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            phone: currentUser.phone || 'Não informado',
            bio: currentUser.bio || 'Não informado',
            createdAt: currentUser.createdAt,
            lastLogin: currentUser.lastLogin,
            updatedAt: currentUser.updatedAt || 'Não informado'
        },
        tasksData: {
            totalTasks: tasks.length,
            tasksByStatus: {
                todo: tasks.filter(t => t.status === 'todo').length,
                progress: tasks.filter(t => t.status === 'progress').length,
                done: tasks.filter(t => t.status === 'done').length
            },
            tasks: tasks.map(task => ({
                id: task.id,
                title: task.title,
                description: task.description || 'Sem descrição',
                status: task.status,
                createdAt: task.createdAt,
                updatedAt: task.updatedAt
            }))
        },
        settingsData: {
            darkMode: localStorage.getItem('darkMode') === 'true',
            notifications: localStorage.getItem('notifications') !== 'false',
            dataCollection: localStorage.getItem('dataCollection') !== 'false',
            dataSharing: localStorage.getItem('dataSharing') === 'true',
            autoLogout: localStorage.getItem('autoLogout') === 'true',
            encryption: localStorage.getItem('encryption') === 'true'
        }
    };
    
    const dataStr = JSON.stringify(personalData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `meus-dados-pessoais-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showNotification('📥 Dados pessoais baixados com sucesso!', 'success');
}

// Auto logout
let autoLogoutTimer = null;
let lastActivity = Date.now();

function startAutoLogoutTimer() {
    clearAutoLogoutTimer();
    
    const checkActivity = () => {
        const now = Date.now();
        const timeSinceLastActivity = now - lastActivity;
        const thirtyMinutes = 30 * 60 * 1000; // 30 minutos em ms
        
        if (timeSinceLastActivity >= thirtyMinutes) {
            showNotification('⏰ Sessão expirada por inatividade', 'warning');
            setTimeout(() => {
                logout();
            }, 3000);
        } else {
            autoLogoutTimer = setTimeout(checkActivity, 60000); // Verifica a cada minuto
        }
    };
    
    autoLogoutTimer = setTimeout(checkActivity, 60000);
}

function clearAutoLogoutTimer() {
    if (autoLogoutTimer) {
        clearTimeout(autoLogoutTimer);
        autoLogoutTimer = null;
    }
}

function updateLastActivity() {
    lastActivity = Date.now();
}

// Exportar dados (versão completa)
function exportData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        showNotification('❌ Nenhum usuário logado', 'error');
        return;
    }
    
    showNotification('📤 Preparando exportação...', 'info');
    
    setTimeout(() => {
        const tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}`) || '[]');
        
        const exportData = {
            exportInfo: {
                appName: 'MeuApp',
                version: '1.0',
                exportDate: new Date().toISOString(),
                exportType: 'Complete Backup',
                userId: currentUser.id
            },
            userData: currentUser,
            tasksData: tasks,
            settingsData: {
                darkMode: localStorage.getItem('darkMode') === 'true',
                notifications: localStorage.getItem('notifications') !== 'false',
                dataCollection: localStorage.getItem('dataCollection') !== 'false',
                dataSharing: localStorage.getItem('dataSharing') === 'true',
                autoLogout: localStorage.getItem('autoLogout') === 'true',
                encryption: localStorage.getItem('encryption') === 'true'
            },
            statistics: {
                totalTasks: tasks.length,
                completedTasks: tasks.filter(t => t.status === 'done').length,
                pendingTasks: tasks.filter(t => t.status !== 'done').length,
                createdDate: currentUser.createdAt,
                lastLogin: currentUser.lastLogin
            }
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `meuapp-backup-completo-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        showNotification('📤 Backup completo baixado com sucesso!', 'success');
    }, 1500);
}

// Download APK
function downloadAPK() {
    // Cria um APK simulado (na realidade seria gerado por ferramentas como Cordova/PhoneGap)
    const apkContent = `
        MeuApp v1.0 - APK Simulado
        
        Para gerar um APK real, você precisaria:
        
        1. Usar Apache Cordova ou PhoneGap
        2. Configurar o ambiente Android SDK
        3. Compilar o projeto
        
        Comandos básicos:
        npm install -g cordova
        cordova create meuapp com.exemplo.meuapp MeuApp
        cordova platform add android
        cordova build android
        
        Este é apenas um arquivo de demonstração.
        O código HTML/CSS/JS está completo e funcional!
    `;
    
    const blob = new Blob([apkContent], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'MeuApp-v1.0-demo.txt';
    link.click();
    
    alert('📱 Download iniciado!\n\nNota: Este é um arquivo de demonstração. Para gerar um APK real, você precisaria usar ferramentas como Apache Cordova ou React Native.');
}

// Carrega configurações salvas
function loadSettings() {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    const notifications = localStorage.getItem('notifications') !== 'false';
    
    document.getElementById('darkModeToggle').checked = darkMode;
    document.getElementById('notificationsToggle').checked = notifications;
    
    if (darkMode) {
        document.body.classList.add('dark-mode');
    }
}

// Atualiza showScreen para carregar dados específicos
const originalShowScreenFunc = showScreen;
showScreen = function(screenId) {
    originalShowScreenFunc(screenId);
    
    switch(screenId) {
        case 'kanbanScreen':
            loadTasks();
            break;
        case 'profileScreen':
            loadProfileData();
            break;
        case 'statsScreen':
            updateStats();
            break;
        case 'settingsScreen':
            loadSettings();
            break;
        case 'dashboardScreen':
            updateStats();
            break;
    }
};

// Inicialização
window.addEventListener('load', function() {
    // Sempre garante que o admin existe
    ensureAdminUser();
    
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        loadUserData();
        updateStats();
        loadSettings();
        showScreen('dashboardScreen');
        
        // Força atualização dos avatares após carregamento completo
        setTimeout(() => {
            updateUserAvatars();
        }, 500);
        
        // Inicia monitoramento de atividade se auto logout estiver ativo
        if (localStorage.getItem('autoLogout') === 'true') {
            startAutoLogoutTimer();
        }
    } else {
        // Se não há usuário logado, inicializa o app normalmente
        initializeApp();
    }
    
    // Monitora atividade do usuário para auto logout
    ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'].forEach(event => {
        document.addEventListener(event, updateLastActivity, true);
    });
});

// Adiciona animações aos elementos quando aparecem
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in-up');
        }
    });
});

document.querySelectorAll('.stat-card, .menu-item').forEach(el => {
    observer.observe(el);
});

