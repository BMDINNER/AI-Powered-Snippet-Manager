import { Router } from 'express';
import { snippetController } from '../controllers/snippet-controller.js';
import { authenticate } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = Router();
const controller = snippetController;

// Snippets are private to their owner.
router.get('/', authenticate, controller.getSnippets.bind(controller));
router.get('/languages', authenticate, controller.getLanguages.bind(controller));
router.get('/tags', authenticate, controller.getTags.bind(controller));
router.get('/categories', authenticate, controller.getCategories.bind(controller));
router.get('/:id', authenticate, controller.getSnippet.bind(controller));

// Protected routes (require authentication)
router.post('/', authenticate, csrfProtection, controller.createSnippet.bind(controller));
router.put('/:id', authenticate, csrfProtection, controller.updateSnippet.bind(controller));
router.delete('/:id', authenticate, csrfProtection, controller.deleteSnippet.bind(controller));

export default router;