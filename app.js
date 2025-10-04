// Simple mini e-learning app logic
(function(){
  const courses = [
    {id: 'c1', title: 'Intro to HTML', desc: 'Learn the basics of HTML, tags, and structure.'},
    {id: 'c2', title: 'CSS Fundamentals', desc: 'Styling websites, layouts, and responsive design.'},
    {id: 'c3', title: 'JavaScript Essentials', desc: 'Variables, functions, DOM, and events.'},
    {id: 'c4', title: 'Frontend Tooling', desc: 'Build tools, bundlers, and workflow basics.'},
    {id: 'c5', title: 'Accessibility Basics', desc: 'Make your web content accessible to everyone.'}
  ];

  // Elements
  const courseListEl = document.getElementById('courseList');
  const courseTitleEl = document.getElementById('courseTitle');
  const courseDescEl = document.getElementById('courseDesc');
  const markBtn = document.getElementById('markComplete');
  const themeToggle = document.getElementById('themeToggle');
  const authBtn = document.getElementById('authBtn');
  const authPanel = document.getElementById('authPanel');
  const authForm = document.getElementById('authForm');
  const authTitle = document.getElementById('authTitle');
  const toggleAuthMode = document.getElementById('toggleAuthMode');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const searchInput = document.getElementById('searchInput');

  let selectedCourse = null;
  let authMode = 'login'; // or 'signup'

  // Theme
  function loadTheme(){
    const t = localStorage.getItem('theme') || 'dark';
    if(t === 'light') document.documentElement.setAttribute('data-theme','light');
    else document.documentElement.removeAttribute('data-theme');
    themeToggle.textContent = t === 'light' ? '☀️' : '🌙';
  }
  themeToggle.addEventListener('click', ()=>{
    const cur = document.documentElement.getAttribute('data-theme')==='light' ? 'light' : 'dark';
    const next = cur === 'light' ? 'dark' : 'light';
    if(next === 'light') document.documentElement.setAttribute('data-theme','light'); else document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', next);
    themeToggle.textContent = next === 'light' ? '☀️' : '🌙';
  });
  loadTheme();

  // Auth
  function currentUser(){
    return localStorage.getItem('sessionUser');
  }

  function showAuthPanel(){
    authPanel.classList.toggle('hidden', false);
  }
  function hideAuthPanel(){
    authPanel.classList.add('hidden');
  }

  authBtn.addEventListener('click', ()=>{
    if(currentUser()){
      // logout
      localStorage.removeItem('sessionUser');
      authBtn.textContent = 'Login / Signup';
      renderCourseList();
      alert('Logged out');
    } else {
      showAuthPanel();
    }
  });

  toggleAuthMode.addEventListener('click', ()=>{
    authMode = authMode === 'login' ? 'signup' : 'login';
    authTitle.textContent = authMode === 'login' ? 'Login' : 'Create account';
    toggleAuthMode.textContent = authMode === 'login' ? 'Create account' : 'Back to login';
  });

  authForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const u = usernameInput.value.trim();
    const p = passwordInput.value;
    if(!u || !p) return alert('Enter username and password');

    const users = JSON.parse(localStorage.getItem('users')||'{}');
    if(authMode === 'signup'){
      if(users[u]) return alert('User exists, pick another username');
      users[u] = {password: p, completed: []};
      localStorage.setItem('users', JSON.stringify(users));
      localStorage.setItem('sessionUser', u);
      hideAuthPanel();
      authBtn.textContent = u;
      renderCourseList();
      alert('Account created — logged in');
    } else {
      if(!users[u] || users[u].password !== p) return alert('Invalid credentials');
      localStorage.setItem('sessionUser', u);
      hideAuthPanel();
      authBtn.textContent = u;
      renderCourseList();
      alert('Logged in');
    }
  });

  // Course list rendering
  function isCompletedForUser(courseId){
    const u = currentUser();
    if(!u) return false;
    const users = JSON.parse(localStorage.getItem('users')||'{}');
    return users[u] && Array.isArray(users[u].completed) && users[u].completed.includes(courseId);
  }

  function toggleComplete(courseId){
    const u = currentUser();
    if(!u) return alert('Please login to mark complete');
    const users = JSON.parse(localStorage.getItem('users')||'{}');
    users[u].completed = users[u].completed || [];
    const idx = users[u].completed.indexOf(courseId);
    if(idx === -1) users[u].completed.push(courseId); else users[u].completed.splice(idx,1);
    localStorage.setItem('users', JSON.stringify(users));
    renderCourseList();
    renderCourseDetail(selectedCourse);
  }

  function renderCourseList(filter=''){
    courseListEl.innerHTML = '';
    const q = filter.trim().toLowerCase();
    courses.filter(c=>c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)).forEach(c=>{
      const li = document.createElement('li');
      li.className = 'course-item';
      li.dataset.id = c.id;
      li.innerHTML = `<div>
          <div class="title">${c.title}</div>
          <div class="meta">${c.desc}</div>
        </div>
        <div class="actions">${isCompletedForUser(c.id)? '<span class="muted">Completed</span>' : '<small class="muted">Not started</small>'}</div>`;
      li.addEventListener('click', ()=>{ selectCourse(c.id); });
      courseListEl.appendChild(li);
    });
    // update auth button text if logged in
    const u = currentUser();
    authBtn.textContent = u ? u : 'Login / Signup';
  }

  function selectCourse(id){
    selectedCourse = courses.find(c=>c.id===id);
    renderCourseDetail(selectedCourse);
  }

  function renderCourseDetail(course){
    if(!course){
      courseTitleEl.textContent = 'Select a course';
      courseDescEl.textContent = 'Pick a course from the left to see details.';
      markBtn.classList.add('hidden');
      return;
    }
    courseTitleEl.textContent = course.title;
    courseDescEl.textContent = course.desc;
    const completed = isCompletedForUser(course.id);
    markBtn.textContent = completed ? 'Mark as incomplete' : 'Mark complete';
    markBtn.classList.toggle('hidden', false);
    markBtn.onclick = ()=>{ toggleComplete(course.id); };
  }

  searchInput.addEventListener('input', ()=>{
    renderCourseList(searchInput.value);
  });

  // initial render
  renderCourseList();
  renderCourseDetail(null);

})();
