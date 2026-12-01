import { TodoEntity, type TodoCompletedEvent } from '../../domain';
import { TodoCompletedLoggerObserver } from './todoCompletedLogger.observer';
import { TodoCompletedNotificationObserver } from './todoCompletedNotification.observer';

describe('tests in todo completed observers', () => {
	const sampleEvent: TodoCompletedEvent = {
		todo: new TodoEntity(7, 'Terminar auditoria', true),
		completedAt: new Date('2026-11-30T15:30:00.000Z')
	};

	test('TodoCompletedLoggerObserver should log completion details', () => {
		const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
		const observer = new TodoCompletedLoggerObserver();

		observer.update(sampleEvent);

		expect(logSpy).toHaveBeenCalledTimes(1);
		expect(logSpy).toHaveBeenCalledWith(
			'[TODO_COMPLETED] [2026-11-30T15:30:00.000Z] Todo #7 ("Terminar auditoria") marked as completed.'
		);

		logSpy.mockRestore();
	});

	test('TodoCompletedNotificationObserver should emit simulated notification on configured channel', () => {
		const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
		const observer = new TodoCompletedNotificationObserver('email');

		observer.update(sampleEvent);

		expect(logSpy).toHaveBeenCalledTimes(1);
		expect(logSpy).toHaveBeenCalledWith(
			'[NOTIFICATION:EMAIL] [2026-11-30T15:30:00.000Z] Todo #7 completed: "Terminar auditoria"'
		);

		logSpy.mockRestore();
	});
});
