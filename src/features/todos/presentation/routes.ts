// src\features\todos\presentation\routes.ts

import { Router } from 'express';

import { envs } from '../../../core';
import { TodoCompletedSubject } from '../domain';
import {
	TodoCompletedLoggerObserver,
	TodoCompletedNotificationObserver,
	TodoDatasourceImpl,
	TodoRepositoryImpl
} from '../infraestructure';
import { TodoController } from './controller';
import { AuthDatasourceImpl, AuthMiddleware, AuthRepositoryImpl } from '../../auth';

export class TodoRoutes {
	static get routes(): Router {
		const router = Router();

		//* This datasource can be change
		const datasource = new TodoDatasourceImpl();
		const repository = new TodoRepositoryImpl(datasource);

		const completedPublisher = new TodoCompletedSubject();
		completedPublisher.subscribe(new TodoCompletedLoggerObserver());
		if (envs.ENABLE_TODO_NOTIFICATIONS) {
			completedPublisher.subscribe(new TodoCompletedNotificationObserver('console'));
		}

		const controller = new TodoController(repository, completedPublisher);

		// * Authentication middleware
		const authDatasource = new AuthDatasourceImpl();
		const authRepository = new AuthRepositoryImpl(authDatasource);
		const authMiddleware = new AuthMiddleware(authRepository);

		router.get('/', controller.getAll);
		router.get('/:id', controller.getById);
		router.post('/', [authMiddleware.validateJWT], controller.create);
		router.put('/:id', controller.update);
		router.delete('/:id', controller.delete);

		// rest of operations
		// ...

		return router;
	}
}
