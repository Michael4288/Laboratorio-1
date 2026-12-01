import { type TodoCompletedEvent, type TodoCompletedObserver } from '../../domain';

export class TodoCompletedNotificationObserver implements TodoCompletedObserver {
	constructor(private readonly channel: string = 'console') {}

	public update(event: TodoCompletedEvent): void {
		const { todo, completedAt } = event;
		console.log(
			`[NOTIFICATION:${this.channel.toUpperCase()}] [${completedAt.toISOString()}] Todo #${todo.id} completed: "${todo.text}"`
		);
	}
}
