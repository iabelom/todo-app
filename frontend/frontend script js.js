const selectors = {
  newTask: document.getElementById('newTask'),
  addBtn: document.getElementById('addBtn'),
  taskList: document.getElementById('taskList'),
  filter: document.getElementById('filter'),
  categorySelect: document.getElementById('categorySelect'),
  dueDate: document.getElementById('dueDate'),
  darkToggle: document.getElementById('darkToggle')
}

async function fetchTasks(){
  const res = await fetch('/api/tasks')
  return await res.json()
}

async function addTaskAPI(payload){
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  })
  return await res.json()
}

async function updateTaskAPI(id, payload){
  const res = await fetch(`/api/tasks/${id}`, {
    method: 'PUT',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  })
  return await res.json()
}

async function deleteTaskAPI(id){
  await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
}

function escapeHtml(s){ return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') }

async function render(){
  const q = selectors.filter.value.toLowerCase()
  const tasks = await fetchTasks()
  selectors.taskList.innerHTML = ''
  tasks.filter(t=> t.text.toLowerCase().includes(q)).forEach((t)=>{
    const div = document.createElement('div')
    div.className = 'task'
    if(t.done) div.classList.add('completed')
    div.innerHTML = `
      <div>
        <input type="checkbox" ${t.done? 'checked':''} data-id="${t.id}" class="chk">
        <strong>${escapeHtml(t.text)}</strong>
        <div class="meta">${t.category} · ${t.due || 'No due'}</div>
      </div>
      <div>
        <button data-id="${t.id}" class="edit">Edit</button>
        <button data-id="${t.id}" class="del">Delete</button>
      </div>`
    selectors.taskList.appendChild(div)
  })
}

selectors.addBtn.addEventListener('click', async ()=>{
  const text = selectors.newTask.value.trim()
  if(!text) return alert('Add a task')
  await addTaskAPI({ text, category: selectors.categorySelect.value, due: selectors.dueDate.value || '' })
  selectors.newTask.value = ''
  selectors.dueDate.value = ''
  render()
})

selectors.filter.addEventListener('input', render)

selectors.taskList.addEventListener('click', async (e)=>{
  const id = e.target.getAttribute('data-id')
  if(!id) return
  if(e.target.classList.contains('del')){
    if(!confirm('Delete task?')) return
    await deleteTaskAPI(id)
    render()
    return
  }
  if(e.target.classList.contains('edit')){
    const newText = prompt('Edit task', e.target.closest('.task').querySelector('strong').innerText)
    if(newText!=null){
      await updateTaskAPI(id, { text: newText })
      render()
    }
    return
  }
})

selectors.taskList.addEventListener('change', async (e)=>{
  if(e.target.classList.contains('chk')){
    const id = e.target.getAttribute('data-id')
    await updateTaskAPI(id, { done: e.target.checked })
    render()
  }
})

selectors.darkToggle.addEventListener('change', (e)=> document.body.classList.toggle('dark', e.target.checked))

render()
