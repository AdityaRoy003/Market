import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// Middleware to authenticate
const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

router.get('/', authenticate, async (req: any, res) => {
    try {
        const favorites = await prisma.favorite.findMany({
            where: { userId: req.userId },
            include: { product: true },
        });
        res.json(favorites.map(f => f.product));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch favorites' });
    }
});

router.post('/:productId', authenticate, async (req: any, res) => {
    const { productId } = req.params;
    try {
        // Check if already favorite
        const existing = await prisma.favorite.findUnique({
            where: {
                userId_productId: {
                    userId: req.userId,
                    productId: Number(productId),
                },
            },
        });

        if (existing) {
            // Remove favorite
            await prisma.favorite.delete({
                where: { id: existing.id },
            });
            res.json({ message: 'Removed from favorites', isFavorite: false });
        } else {
            // Add favorite
            await prisma.favorite.create({
                data: {
                    userId: req.userId,
                    productId: Number(productId),
                },
            });
            res.json({ message: 'Added to favorites', isFavorite: true });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to toggle favorite' });
    }
});

export default router;
