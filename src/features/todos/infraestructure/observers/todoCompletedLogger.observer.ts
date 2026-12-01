import { type TodoCompletedEvent, type TodoCompletedObserver } from '../../domain';

export class TodoCompletedLoggerObserver implements TodoCompletedObserver {
	public update(event: TodoCompletedEvent): void {
		const { todo, completedAt } = event;
		console.log(
			`[TODO_COMPLETED] [${completedAt.toISOString()}] Todo #${todo.id} ("${todo.text}") marked as completed.`
		);
	}
}
