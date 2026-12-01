import { TodoEntity } from '../entities';
import {
	TodoCompletedSubject,
	type TodoCompletedEvent,
	type TodoCompletedObserver
} from './todoCompleted.observer';

describe('tests in todoCompleted.observer.ts', () => {
	const sampleEvent: TodoCompletedEvent = {
		todo: new TodoEntity(1, 'Auditar arquitectura', true),
		completedAt: new Date('2026-11-30T12:00:00.000Z')
	};

	test('should notify all subscribed observers', async () => {
		const subject = new TodoCompletedSubject();
		const firstObserver: TodoCompletedObserver = { update: jest.fn() };
		const secondObserver: TodoCompletedObserver = { update: jest.fn() };

		subject.subscribe(firstObserver);
		subject.subscribe(secondObserver);

		await subject.notify(sampleEvent);

		expect(firstObserver.update).toHaveBeenCalledTimes(1);
		expect(firstObserver.update).toHaveBeenCalledWith(sampleEvent);
		expect(secondObserver.update).toHaveBeenCalledTimes(1);
		expect(secondObserver.update).toHaveBeenCalledWith(sampleEvent);
	});

	test('should not notify an unsubscribed observer', async () => {
		const subject = new TodoCompletedSubject();
		const observer: TodoCompletedObserver = { update: jest.fn() };

		subject.subscribe(observer);
		subject.unsubscribe(observer);

		await subject.notify(sampleEvent);

		expect(observer.update).not.toHaveBeenCalled();
	});

	test('should isolate errors so other observers still execute', async () => {
		const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
		const subject = new TodoCompletedSubject();
		const failingObserver: TodoCompletedObserver = {
			update: jest.fn().mockRejectedValue(new Error('Notification service down'))
		};
		const healthyObserver: TodoCompletedObserver = { update: jest.fn() };

		subject.subscribe(failingObserver);
		subject.subscribe(healthyObserver);

		await expect(subject.notify(sampleEvent)).resolves.toBeUndefined();

		expect(failingObserver.update).toHaveBeenCalledTimes(1);
		expect(healthyObserver.update).toHaveBeenCalledTimes(1);
		expect(errorSpy).toHaveBeenCalled();

		errorSpy.mockRestore();
	});
});
