document.addEventListener('DOMContentLoaded', async () => {
    const sidebar = document.getElementById('sidebar');
    const toggleSidebarBtn = document.getElementById('toggle-sidebar');
    const themeToggleBtn = document.getElementById('theme-toggle');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileOverlay = document.getElementById('mobile-overlay');
    const navItems = document.querySelectorAll('.sidebar-nav li');
    const pageContent = document.getElementById('page-content');
    const userName = document.getElementById('user-name');
    const userRole = document.getElementById('user-role');
    const logoutBtn = document.getElementById('logout-btn');
    const searchInput = document.querySelector('.search-bar input');
    const savedTheme = localStorage.getItem('theme');
    let currentPage = 'dashboard';

    const closeMobileMenu = () => {
        if (sidebar) {
            sidebar.classList.remove('mobile-open');
        }

        if (mobileOverlay) {
            mobileOverlay.classList.remove('active');
        }
    };

    const openMobileMenu = () => {
        if (sidebar) {
            sidebar.classList.add('mobile-open');
        }

        if (mobileOverlay) {
            mobileOverlay.classList.add('active');
        }
    };

    const applySidebarIcon = () => {
        const icon = toggleSidebarBtn.querySelector('i');
        icon.setAttribute('data-lucide', sidebar.classList.contains('collapsed') ? 'chevron-right' : 'chevron-left');
        lucide.createIcons();
    };

    const loadPage = (page) => {
        currentPage = page;

        switch (page) {
            case 'dashboard':
                if (window.DashboardModule) window.DashboardModule.init(pageContent);
                break;
            case 'clients':
                if (window.ClientsModule) window.ClientsModule.init(pageContent);
                break;
            case 'projects':
                if (window.ProjectsModule) window.ProjectsModule.init(pageContent);
                break;
            case 'domains':
                if (window.DomainsModule) window.DomainsModule.init(pageContent);
                break;
            case 'finance':
                if (window.FinanceModule) window.FinanceModule.init(pageContent);
                break;
            case 'tasks':
                if (window.TasksModule) window.TasksModule.init(pageContent);
                break;
            default:
                pageContent.innerHTML = `<h1>${page.charAt(0).toUpperCase() + page.slice(1)}</h1><p>Em desenvolvimento...</p>`;
        }

        lucide.createIcons();
    };

    if (toggleSidebarBtn) {
        toggleSidebarBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            applySidebarIcon();
        });
    }

    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            if (sidebar.classList.contains('mobile-open')) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        });
    }

    if (mobileOverlay) {
        mobileOverlay.addEventListener('click', closeMobileMenu);
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            const icon = themeToggleBtn.querySelector('i');
            icon.setAttribute('data-lucide', document.body.classList.contains('light-mode') ? 'moon' : 'sun');
            lucide.createIcons();
            localStorage.setItem('theme', document.body.classList.contains('light-mode') ? 'light' : 'dark');
        });
    }

    navItems.forEach((item) => {
        item.addEventListener('click', (event) => {
            event.preventDefault();
            navItems.forEach((navItem) => navItem.classList.remove('active'));
            item.classList.add('active');
            closeMobileMenu();
            loadPage(item.getAttribute('data-page'));
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', (event) => {
            const term = event.target.value.toLowerCase();
            if (term.length > 2) {
                console.log(`Pesquisando por: ${term}`);
            }
        });
    }

    window.exportData = () => {
        const data = {
            clients: window.Storage.get('clients'),
            projects: window.Storage.get('projects'),
            domains: window.Storage.get('domains'),
            tasks: window.Storage.get('tasks'),
            notes: window.Storage.get('notes')
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'nexus_backup.json';
        a.click();

        if (window.Notifications) {
            window.Notifications.success('Backup exportado com sucesso!');
        }
    };

    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await window.NexusSupabase.signOut();
            window.location.href = 'pages/login.html';
        });
    }

    const { data } = await window.NexusSupabase.getSession();

    if (!data.session && !window.location.pathname.endsWith('login.html')) {
        window.location.href = 'pages/login.html';
        return;
    }

    if (data.session) {
        const user = data.session.user;

        if (userName) {
            userName.textContent = user.user_metadata?.name || user.email.split('@')[0];
        }

        if (userRole) {
            userRole.textContent = user.email;
        }
    }

    await window.Storage.initData();

    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        themeToggleBtn.querySelector('i').setAttribute('data-lucide', 'moon');
        lucide.createIcons();
    }

    loadPage(currentPage);

    window.Storage.onChange(() => {
        loadPage(currentPage);
    });
});
