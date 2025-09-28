const express = require('express')
const fs = require('fs')
const path = require('path')
const cors = require('cors')
const { nanoid } = require('nanoid')

const app = express()
const PORT = process.env.PORT || 3001
const DATA_DIR = path.join(__dirname, 'data')
const TASK_FILE = path.join(DATA_DIR, 'tasks.json')

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '..', 'frontend')))

// ensure data dir and file
if(!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
if(!fs.existsSync(TASK_FILE)) fs.writeFileSync(TASK_FILE, '[]', 'utf8')

function readTasks(){
  try {
    const raw = fs.readFileSync(TASK_FILE, 'utf8')
    return JSON.parse(raw)
  } catch(e){
    return []
  }
}
function writeTasks(tasks){
  fs.writeFileSync(TASK_FILE, JSON.stringify(tasks, null, 2), 'utf8')
}

// REST endpoints
app.get('/api/tasks', (req,res)=>{
  res.json(readTasks())
})

app.post('/api/tasks', (req,res)=>{
  const tasks = readTasks()
  const { text, category, due } = req.body
  const newTask = { id: nanoid(8), text: text || '', category: category || 'general', due: due || '', done: false, createdAt: Date.now() }
  tasks.unshift(newTask)
  writeTasks(tasks)
  res.status(201).json(newTask)
})

app.put('/api/tasks/:id', (req,res)=>{
  const tasks = readTasks()
  const id = req.params.id
  const idx = tasks.findIndex(t=> t.id === id)
  if(idx === -1) return res.status(404).json({ error: 'Not found' })
  const updated = Object.assign(tasks[idx], req.body)
  tasks[idx] = updated
  writeTasks(tasks)
  res.json(updated)
})

app.delete('/api/tasks/:id', (req,res)=>{
  let tasks = readTasks()
  tasks = tasks.filter(t=> t.id !== req.params.id)
  writeTasks(tasks)
  res.status(204).send()
})

// fallback
app.get('*', (req,res)=>{
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'))
})

app.listen(PORT, ()=> console.log(`To-Do backend running on http://localhost:${PORT}`))
