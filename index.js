const express = require('express');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const app = express();
app.use(express.json());
app.use(async (req, res, next) => {
    try {
        await prisma.log.create({
            data: {
                method: req.method,
                endpoint: req.url
            }
        });
    } catch (error) {
        console.error("Помилка логування:", error);
    }
    next();
});

app.get('/admin/logs', async (req, res) => {
    const logs = await prisma.log.findMany({
        orderBy: { timestamp: 'desc' },
        take: 50
    });
    res.json(logs);
});

app.post('/users', async (req, res) => {
    const { email, username } = req.body;
    try {
        const user = await prisma.user.create({ data: { email, username } });
        res.status(201).json(user);
    } catch (error) {
        res.status(400).json({ error: "Помилка створення користувача" });
    }
});

app.post('/posts', async (req, res) => {
    const { content, authorId } = req.body;
    try {
        const post = await prisma.post.create({
            data: { content, authorId }
        });
        res.status(201).json(post);
    } catch (error) {
        res.status(400).json({ error: "Не вдалося створити пост" });
    }
});

app.post('/comments', async (req, res) => {
    const { text, postId, authorId } = req.body;
    try {
        const comment = await prisma.comment.create({
            data: { text, postId, authorId }
        });
        res.status(201).json(comment);
    } catch (error) {
        res.status(400).json({ error: "Не вдалося додати коментар" });
    }
});


app.get('/posts/search', async (req, res) => {
    const { q, sortByDate } = req.query;

    try {
        const posts = await prisma.post.findMany({
            where: {
                content: {
                    contains: q || "",
                }
            },
            orderBy: {
                createdAt: sortByDate === 'asc' ? 'asc' : 'desc'
            },
            include: {
                author: { select: { username: true } }, 
                _count: { select: { comments: true, likes: true } }
            }
        });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: "Помилка пошуку" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
});