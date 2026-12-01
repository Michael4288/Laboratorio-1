import { UpdateTodoDto } from '../dtos';
import { TodoEntity } from '../entities';
import { type TodoCompletedPublisher } from '../observers';
import { TodoRepository } from '../repositories/respository';
import { UpdateTodo, UpdateTodoUseCase } from './update.usecase';

describe('tests in update.usecase.ts', () => {
	let repository: jest.Mocked<TodoRepository>;
	let updateTodoUseCase: UpdateTodoUseCase;

	beforeEach(() => {
		repository = {
			create: jest.fn(),
			getAll: jest.fn(),
			getById: jest.fn(),
			update: jest.fn(),
			delete: jest.fn()
		} as jest.Mocked<TodoRepository>;

		updateTodoUseCase = new UpdateTodo(repository);
	});

	test('should update a todo item successfully', async () => {
		const updateData = UpdateTodoDto.create({ id: 1, text: 'Test Todo updated' });
		const updatedTodo: TodoEntity = { id: 1, text: 'Test Todo updated', isCompleted: false };

		repository.update.mockResolvedValue(updatedTodo);

		const result = await updateTodoUseCase.execute(updateData);

		expect(repository.update).toHaveBeenCalledWith(updateData);
		expect(result).toEqual(updatedTodo);
	});

	test('should throw an error if repository.update fails', async () => {
		const updateData = UpdateTodoDto.create({ id: 1, text: 'Test Todo updated' });
		const error = new Error('Repository update failed');

		repository.update.mockRejectedValue(error);

		await expect(updateTodoUseCase.execute(updateData)).rejects.toThrow(error);
	});

	test('should notify completedPublisher when todo transitions from pending to completed', async () => {
		const publisher: jest.Mocked<TodoCompletedPublisher> = {
			subscribe: jest.fn(),
			unsubscribe: jest.fn(),
			notify: jest.fn().mockResolvedValue(undefined)
		};
		const useCaseWithPublisher = new UpdateTodo(repository, publisher);
		const updateData = UpdateTodoDto.create({ id: 1, isCompleted: true });
		const previousTodo: TodoEntity = { id: 1, text: 'First TODO...', isCompleted: false };
		const updatedTodo: TodoEntity = { id: 1, text: 'First TODO...', isCompleted: true };

		repository.getById.mockResolvedValue(previousTodo);
		repository.update.mockResolvedValue(updatedTodo);

		const result = await useCaseWithPublisher.execute(updateData);

		expect(result).toEqual(updatedTodo);
		expect(publisher.notify).toHaveBeenCalledTimes(1);
		expect(publisher.notify).toHaveBeenCalledWith({
			todo: updatedTodo,
			completedAt: expect.any(Date)
		});
	});

	test('should not notify completedPublisher when todo was already completed', async () => {
		const publisher: jest.Mocked<TodoCompletedPublisher> = {
			subscribe: jest.fn(),
			unsubscribe: jest.fn(),
			notify: jest.fn().mockResolvedValue(undefined)
		};
		const useCaseWithPublisher = new UpdateTodo(repository, publisher);
		const updateData = UpdateTodoDto.create({ id: 1, text: 'Edited text', isCompleted: true });
		const previousTodo: TodoEntity = { id: 1, text: 'First TODO...', isCompleted: true };
		const updatedTodo: TodoEntity = { id: 1, text: 'Edited text', isCompleted: true };

		repository.getById.mockResolvedValue(previousTodo);
		repository.update.mockResolvedValue(updatedTodo);

		await useCaseWithPublisher.execute(updateData);

		expect(publisher.notify).not.toHaveBeenCalled();
	});

	test('should not notify completedPublisher when updating only text', async () => {
		const publisher: jest.Mocked<TodoCompletedPublisher> = {
			subscribe: jest.fn(),
			unsubscribe: jest.fn(),
			notify: jest.fn().mockResolvedValue(undefined)
		};
		const useCaseWithPublisher = new UpdateTodo(repository, publisher);
		const updateData = UpdateTodoDto.create({ id: 1, text: 'Only text changed' });
		const updatedTodo: TodoEntity = { id: 1, text: 'Only text changed', isCompleted: false };

		repository.update.mockResolvedValue(updatedTodo);

		await useCaseWithPublisher.execute(updateData);

		expect(repository.getById).not.toHaveBeenCalled();
		expect(publisher.notify).not.toHaveBeenCalled();
	});
});
