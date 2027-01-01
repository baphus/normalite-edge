import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import streakController from '../../controllers/streak.controller';
import {
    pushSubscribeSchema,
    pushUnsubscribeSchema,
    updateStreakSettingsSchema,
} from '../../validators/streak.validator';

const router = Router();

router.use(authenticate, authorize('REVIEWEE'));

router.get('/', streakController.getStreak);
router.patch('/settings', validate(updateStreakSettingsSchema), streakController.updateSettings);
router.get('/push/config', streakController.getPushConfig);
router.post('/push/subscribe', validate(pushSubscribeSchema), streakController.subscribePush);
router.delete('/push/subscribe', validate(pushUnsubscribeSchema), streakController.unsubscribePush);

export default router;
