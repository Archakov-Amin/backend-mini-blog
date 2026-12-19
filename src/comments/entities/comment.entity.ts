import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import type { User } from '../../users/entities/user.entity.js';
import type { Post } from '../../posts/entities/post.entity.js';

@Entity('comments')
export class Comment {
    @PrimaryGeneratedColumn()
    id: number;

    @Column('text')
    text: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @Column()
    postId: number;

    @ManyToOne('Post', 'comments', { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'postId' })
    post: Post;

    @Column()
    authorId: number;

    @ManyToOne('User', 'comments', { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'authorId' })
    author: User;
}