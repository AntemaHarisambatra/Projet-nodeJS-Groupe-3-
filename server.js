// server.js - Backend pour Mini Réseau Social

const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
// Express recherche par défaut dans un dossier `views`.
// Le projet a le dossier `view` (singulier) — on force le chemin correct.
app.set('views', path.join(__dirname, 'view'));

const generateId = () => Date.now() + Math.floor(Math.random() * 1000);

function getPosts() {
    try {
        if (!fs.existsSync(DATA_FILE)) return [];
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error('Erreur de lecture de data.json:', e.message);
        return [];
    }
}

function savePosts(posts) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2));
}

// Pages (server-side render)
app.get('/', (req, res) => {
    const posts = getPosts();
    posts.sort((a, b) => b.id - a.id);
    res.render('index', { posts });
});

// Form submit (server-side)
app.post('/post', (req, res) => {
    const { content } = req.body;
    if (!content || content.trim().length === 0) return res.redirect('/');

    const posts = getPosts();
    const newPost = { id: generateId(), content: content.substring(0, 1000), likes: 0 };
    posts.push(newPost);
    savePosts(posts);
    res.redirect('/');
});

app.post('/like/:id', (req, res) => {
    const postId = parseInt(req.params.id);
    const posts = getPosts();
    const idx = posts.findIndex(p => p.id === postId);
    if (idx !== -1) {
        posts[idx].likes = (posts[idx].likes || 0) + 1;
        savePosts(posts);
    }
    res.redirect('/');
});

// JSON API (for dynamic front-end)
app.get('/api/posts', (req, res) => {
    const posts = getPosts();
    posts.sort((a, b) => b.id - a.id);
    res.json(posts);
});

app.post('/api/posts', (req, res) => {
    const { content } = req.body;
    if (!content || content.trim().length === 0) return res.status(400).json({ error: 'Content required' });
    const posts = getPosts();
    const newPost = { id: generateId(), content: content.substring(0, 1000), likes: 0 };
    posts.push(newPost);
    savePosts(posts);
    res.status(201).json(newPost);
});

app.post('/api/posts/:id/like', (req, res) => {
    const postId = parseInt(req.params.id);
    const posts = getPosts();
    const idx = posts.findIndex(p => p.id === postId);
    if (idx === -1) return res.status(404).json({ error: 'Post not found' });
    posts[idx].likes = (posts[idx].likes || 0) + 1;
    savePosts(posts);
    res.json(posts[idx]);
});

app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
});