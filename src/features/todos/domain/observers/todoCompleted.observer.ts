import { type TodoEntity } from '../entities';

export interface TodoCompletedEvent {
	todo: TodoEntity;
	completedAt: Date;
}

export interface TodoCompletedObserver {
	update: (event: TodoCompletedEvent) => Promise<void> | void;
}

export interface TodoCompletedPublisher {
	subscribe: (observer: TodoCompletedObserver) => void;
	unsubscribe: (observer: TodoCompletedObserver) => void;
	notify: (event: TodoCompletedEvent) => Promise<void>;
}

export class TodoCompletedSubject implements TodoCompletedPublisher {
	private readonly observers = new Set<TodoCompletedObserver>();

	public subscribe(observer: TodoCompletedObserver): void {
		this.observers.add(observer);
	}

	public unsubscribe(observer: TodoCompletedObserver): void {
		this.observers.delete(observer);
	}

	public async notify(event: TodoCompletedEvent): Promise<void> {
		for (const observer of this.observers) {
			try {
				await observer.update(event);
			} catch (error) {
				console.error('[TodoCompletedSubject] Observer execution failed:', error);
			}
		}
	}
}
