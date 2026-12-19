import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
} from 'typeorm';
import type { User } from '../../users/entities/user.entity.js';
import type { Comment } from '../../comments/entities/comment.entity.js';

@Entity('posts')
export class Post {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column('text')
    content: string;

    @Column({ type: 'varchar', nullable: true })
    cover: string | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @Column()
    authorId: number;

    @ManyToOne('User', 'posts', { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'authorId' })
    author: User;

    @OneToMany('Comment', 'post')
    comments: Comment[];
}