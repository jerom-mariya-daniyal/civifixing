document.addEventListener('DOMContentLoaded', () => {

    // --- Global Theme Toggle ---
    const themeToggleBtn = document.getElementById('themeToggle');
    const body = document.body;

    const currentTheme = localStorage.getItem('civicfix-theme');
    if (currentTheme) {
        body.setAttribute('data-theme', currentTheme);
        updateThemeIcon(currentTheme);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        body.setAttribute('data-theme', 'dark');
        updateThemeIcon('dark');
    }

    themeToggleBtn.addEventListener('click', () => {
        let theme = body.getAttribute('data-theme');
        if (theme === 'dark') {
            body.removeAttribute('data-theme');
            localStorage.setItem('civicfix-theme', 'light');
            updateThemeIcon('light');
        } else {
            body.setAttribute('data-theme', 'dark');
            localStorage.setItem('civicfix-theme', 'dark');
            updateThemeIcon('dark');
        }
    });

    function updateThemeIcon(theme) {
        const icon = themeToggleBtn.querySelector('i');
        if (theme === 'dark') {
            icon.className = 'fas fa-sun';
            icon.style.color = '#FFD93D';
        } else {
            icon.className = 'fas fa-moon';
            icon.style.color = '';
        }
    }

    // --- Authentication & Routing State ---
    const authView = document.getElementById('auth-view');
    const userView = document.getElementById('user-view');
    const adminView = document.getElementById('admin-view');

    function checkAuth() {
        const role = localStorage.getItem('civicfix-role');
        const username = localStorage.getItem('civicfix-username');

        authView.classList.add('hidden');
        userView.classList.add('hidden');
        adminView.classList.add('hidden');

        if (!role) {
            authView.classList.remove('hidden');
        } else if (role === 'admin') {
            adminView.classList.remove('hidden');
            renderAdminDashboard();
        } else if (role === 'user') {
            userView.classList.remove('hidden');
            document.getElementById('welcomeUserName').textContent = username;
            document.getElementById('profileName').textContent = username;
            renderUserDashboard(username);

            // Re-trigger animations in user view
            triggerObserver();
        }
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const usr = document.getElementById('loginUsername').value.trim();
            const pwd = document.getElementById('loginPassword').value.trim();

            if (usr === 'admin' && pwd === 'admin123') {
                localStorage.setItem('civicfix-role', 'admin');
                localStorage.setItem('civicfix-username', 'Administrator');
                showNotification('Logged in as Admin');
            } else if (usr === 'user' && pwd === 'user123') {
                localStorage.setItem('civicfix-role', 'user');
                localStorage.setItem('civicfix-username', 'Daniyal Citizen');
                showNotification('Logged in as Citizen');
            } else {
                alert('Invalid Credentials. Please use the demo accounts.');
                return;
            }
            loginForm.reset();
            checkAuth();
        });
    }

    document.querySelectorAll('.logout-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            localStorage.removeItem('civicfix-role');
            localStorage.removeItem('civicfix-username');
            checkAuth();
            showNotification('Successfully logged out');
        });
    });

    // --- Initial Mock Data Database ---
    const initialIssues = [
        { id: 101, username: 'Daniyal Citizen', type: 'Garbage', desc: 'Waste bin overflowing constantly near subway.', location: 'Central Park Station', status: 'Pending', date: '2026-03-18' },
        { id: 102, username: 'Sarah J.', type: 'Road Damage', desc: 'Huge pothole causing traffic issues.', location: '5th Avenue & 42nd St', status: 'Resolved', date: '2026-03-15' },
        { id: 103, username: 'David K.', type: 'Water Leak', desc: 'Burst municipal pipe flooding pedestrian crossing.', location: 'Elm Plaza', status: 'Pending', date: '2026-03-17' },
        { id: 104, username: 'Daniyal Citizen', type: 'Public Safety', desc: 'Streetlights out creating dark zone.', location: 'Oakwood Park', status: 'Resolved', date: '2026-03-10' }
    ];

    let getIssues = () => JSON.parse(localStorage.getItem('civicFixIssues')) || initialIssues;
    let saveIssues = (issues) => localStorage.setItem('civicFixIssues', JSON.stringify(issues));

    // Initialize Local Storage if empty
    if (!localStorage.getItem('civicFixIssues')) {
        saveIssues(initialIssues);
    }

    // --- User Dashboard Logic ---
    function renderUserDashboard(currentUser) {
        const issues = getIssues();
        const userIssues = issues.filter(i => i.username === currentUser).reverse();

        const totReports = userIssues.length;
        const resReports = userIssues.filter(i => i.status === 'Resolved').length;

        document.getElementById('userTotalReports').innerText = totReports;
        document.getElementById('userResolvedReports').innerText = resReports;

        const listContainer = document.getElementById('userIssuesList');
        const emptyMsg = document.getElementById('noUserIssues');

        listContainer.innerHTML = '';
        if (userIssues.length === 0) {
            emptyMsg.classList.remove('hidden');
        } else {
            emptyMsg.classList.add('hidden');
            userIssues.forEach(issue => {
                let typeClass = 'type-garbage';
                let iconClass = 'fa-trash-alt'; let iconColor = 'text-secondary';
                if (issue.type === 'Water Leak') { typeClass = 'type-water'; iconClass = 'fa-tint'; iconColor = 'text-accent'; }
                if (issue.type === 'Road Damage') { typeClass = 'type-road'; iconClass = 'fa-road'; iconColor = 'text-primary'; }
                if (issue.type === 'Public Safety') { typeClass = 'type-safety'; iconClass = 'fa-shield-alt'; iconColor = 'text-danger'; }

                const badgeClass = issue.status === 'Resolved' ? 'status-resolved' : 'status-pending';
                const el = document.createElement('div');
                el.className = `issue-card glass-card 3d-card ${typeClass}`;
                el.innerHTML = `
                    <div class="issue-header">
                        <span class="issue-type ${iconColor}"><i class="fas ${iconClass}"></i> ${issue.type}</span>
                        <span class="badge ${badgeClass}"><i class="fas ${issue.status === 'Resolved' ? 'fa-check' : 'fa-clock'}"></i> ${issue.status}</span>
                    </div>
                    <h4>${issue.location}</h4>
                    <p style="font-size: 0.95rem; margin-bottom:0;">"${issue.desc}"</p>
                    <small class="text-muted mt-2" style="display:block;">Reported on ${new Date(issue.date).toLocaleDateString()}</small>
                `;
                listContainer.appendChild(el);
            });
        }
    }

    // --- Admin Dashboard Logic ---
    function renderAdminDashboard() {
        const issues = getIssues();
        const pendingCount = issues.filter(i => i.status === 'Pending').length;
        const resolvedCount = issues.filter(i => i.status === 'Resolved').length;

        // Counter Animation for Stats
        animateValue("adminTotal", 0, issues.length, 1000);
        animateValue("adminPending", 0, pendingCount, 1000);
        animateValue("adminResolved", 0, resolvedCount, 1000);

        // Analysis Bars calculation
        const types = ['Garbage', 'Water Leak', 'Road Damage', 'Public Safety'];
        types.forEach(type => {
            const typeIssues = issues.filter(i => i.type === type);
            const typeResolved = typeIssues.filter(i => i.status === 'Resolved').length;
            const percentage = typeIssues.length > 0 ? Math.round((typeResolved / typeIssues.length) * 100) : 0;

            let idPrefix = 'gb';
            if (type === 'Water Leak') idPrefix = 'wl';
            if (type === 'Road Damage') idPrefix = 'rd';
            if (type === 'Public Safety') idPrefix = 'ps';

            document.getElementById(`${idPrefix}-pct`).innerText = `${percentage}% Res.`;
            setTimeout(() => {
                document.getElementById(`${idPrefix}-bar`).style.width = `${percentage}%`;
            }, 500);
        });

        renderAdminTable('All');
    }

    function renderAdminTable(filterType) {
        const tbody = document.getElementById('adminTableBody');
        const emptyMsg = document.getElementById('noAdminIssues');
        if (!tbody) return;

        let issues = getIssues().reverse(); // newest first
        if (filterType !== 'All') {
            issues = issues.filter(i => i.status === filterType);
        }

        tbody.innerHTML = '';
        if (issues.length === 0) {
            emptyMsg.classList.remove('hidden');
        } else {
            emptyMsg.classList.add('hidden');
            issues.forEach(issue => {
                const tr = document.createElement('tr');
                const badgeClass = issue.status === 'Resolved' ? 'status-resolved' : 'status-pending';
                const actionBtn = issue.status === 'Resolved'
                    ? `<button class="btn btn-sm action-btn" disabled><i class="fas fa-check"></i> Done</button>`
                    : `<button class="btn btn-sm action-btn" onclick="resolveIssue(${issue.id})">Mark Resolved</button>`;

                tr.innerHTML = `
                    <td>${new Date(issue.date).toLocaleDateString()}</td>
                    <td><i class="fas fa-user-circle text-muted"></i> ${issue.username}</td>
                    <td class="font-weight-bold">${issue.type}</td>
                    <td>${issue.location}</td>
                    <td><span class="badge ${badgeClass}">${issue.status}</span></td>
                    <td>${actionBtn}</td>
                `;
                tbody.appendChild(tr);
            });
        }
    }

    const adminFilterType = document.getElementById('adminFilterType');
    if (adminFilterType) {
        adminFilterType.addEventListener('change', (e) => {
            renderAdminTable(e.target.value);
        });
    }

    // Global function for onclick in HTML strings
    window.resolveIssue = function (id) {
        let issues = getIssues();
        const index = issues.findIndex(i => i.id === id);
        if (index > -1) {
            issues[index].status = 'Resolved';
            saveIssues(issues);
            showNotification('Issue marked as resolved.');
            renderAdminDashboard();
        }
    };

    // --- User Report Form ---
    const reportForm = document.getElementById('reportForm');
    if (reportForm) {
        reportForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const type = document.getElementById('issueType').value;
            const desc = document.getElementById('description').value;
            const location = document.getElementById('location').value;
            const usr = localStorage.getItem('civicfix-username');

            let issues = getIssues();
            issues.push({
                id: Date.now(),
                username: usr,
                type,
                desc,
                location,
                status: 'Pending',
                date: new Date().toISOString().split('T')[0]
            });
            saveIssues(issues);

            reportForm.reset();
            showNotification('Your report has been submitted!');
            renderUserDashboard(usr);
            document.getElementById('user-profile').scrollIntoView({ behavior: 'smooth' });
        });
    }

    // --- Utility Functions ---
    const notificationPopup = document.getElementById('notificationPopup');
    const notifText = document.getElementById('notif-text');
    function showNotification(msg) {
        notifText.innerText = msg;
        notificationPopup.classList.remove('hidden');
        setTimeout(() => notificationPopup.classList.add('show'), 10);
        setTimeout(() => {
            notificationPopup.classList.remove('show');
            setTimeout(() => notificationPopup.classList.add('hidden'), 500);
        }, 3000);
    }

    function animateValue(id, start, end, duration) {
        const obj = document.getElementById(id);
        if (!obj) return;
        if (end === 0) { obj.innerHTML = 0; return; }

        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // Mobile Menu
    document.querySelectorAll('.menu-toggle').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const nav = e.target.closest('.navbar').querySelector('.nav-links');
            if (nav) nav.classList.toggle('active');
        });
    });

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    function triggerObserver() {
        document.querySelectorAll('.fade-in-up, .fade-in, .zoom-in').forEach(el => {
            el.classList.remove('is-visible');
            observer.observe(el);
        });
    }

    // Initialize View
    checkAuth();
    if (localStorage.getItem('civicfix-role') !== 'admin') triggerObserver();
});
