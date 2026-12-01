import { GetTodoByIdDto, type UpdateTodoDto } from '../dtos';
import { type TodoEntity } from '../entities';
import { type TodoCompletedPublisher } from '../observers';
import { type TodoRepository } from '../repositories/respository';

export interface UpdateTodoUseCase {
	execute: (data: UpdateTodoDto) => Promise<TodoEntity>;
}

export class UpdateTodo implements UpdateTodoUseCase {
	constructor(
		private readonly repository: TodoRepository,
		private readonly completedPublisher?: TodoCompletedPublisher
	) {}

	async execute(data: UpdateTodoDto): Promise<TodoEntity> {
		let wasCompleted = false;

		if (this.completedPublisher && data.isCompleted !== undefined) {
			const currentTodo = await this.repository.getById(GetTodoByIdDto.create({ id: data.id }));
			wasCompleted = currentTodo.isCompleted === true || String(currentTodo.isCompleted) === 'true';
		}

		const updatedTodo = await this.repository.update(data);
		const isNowCompleted = updatedTodo.isCompleted === true || String(updatedTodo.isCompleted) === 'true';

		if (this.completedPublisher && !wasCompleted && isNowCompleted) {
			await this.completedPublisher.notify({
				todo: updatedTodo,
				completedAt: new Date()
			});
		}

		return updatedTodo;
	}
}
