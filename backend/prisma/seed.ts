import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    // Clean up existing data to avoid duplicates if re-run (optional, but good for dev)
    // await prisma.favorite.deleteMany();
    // await prisma.product.deleteMany();
    // await prisma.user.deleteMany();

    const hashedPassword = await bcrypt.hash('password123', 10);

    const user1 = await prisma.user.upsert({
        where: { email: 'user1@example.com' },
        update: {},
        create: {
            email: 'user1@example.com',
            password: hashedPassword,
            name: 'Alice',
        },
    });

    const user2 = await prisma.user.upsert({
        where: { email: 'user2@example.com' },
        update: {},
        create: {
            email: 'user2@example.com',
            password: hashedPassword,
            name: 'Bob',
        },
    });

    console.log({ user1, user2 });

    const products = [
        { title: 'Wireless Headphones', description: 'High-quality noise cancelling headphones with 20h battery life.', price: 99.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80' },
        { title: 'Smart Watch', description: 'Tracks your fitness, heart rate, and sleep.', price: 149.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80' },
        { title: 'Laptop Stand', description: 'Ergonomic aluminum stand for better posture.', price: 29.99, image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&q=80' },
        { title: 'Mechanical Keyboard', description: 'RGB mechanical keyboard with blue switches.', price: 89.99, image: 'https://images.unsplash.com/photo-1587829741301-308231f890f5?w=400&q=80' },
        { title: 'USB-C Hub', description: '7-in-1 USB-C hub with HDMI and SD card reader.', price: 39.99, image: 'https://images.unsplash.com/photo-1625762035398-75c1ec889b7b?w=400&q=80' },
        { title: 'Monitor Arm', description: 'Fully adjustable monitor arm for desk mounting.', price: 49.99, image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&q=80' },
        { title: 'Desk Lamp', description: 'Dimmable LED desk lamp with touch control.', price: 19.99, image: 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=400&q=80' },
        { title: 'Mouse Pad', description: 'Extra large gaming mouse pad with anti-slip base.', price: 14.99, image: 'https://images.unsplash.com/photo-1615663245857-acda6b245f75?w=400&q=80' },
        { title: 'Webcam', description: '1080p HD webcam for clear video calls.', price: 59.99, image: 'https://images.unsplash.com/photo-1587302912306-cf1ed9c33146?w=400&q=80' },
        { title: 'Microphone', description: 'Professional USB microphone for streaming.', price: 79.99, image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=400&q=80' },
    ];

    for (const p of products) {
        // Check if exists to avoid dupes if running seed multiple times without clean
        const existing = await prisma.product.findFirst({ where: { title: p.title } });
        if (!existing) {
            await prisma.product.create({
                data: p,
            });
        }
    }

    console.log('Seeded database with products');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
