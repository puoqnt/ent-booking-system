import { Router } from 'express';
import * as paymentController from './payment.controller';
import { authGuard } from '../../common/guards/auth.guard';

const router = Router();

router.post('/create-payment-url', paymentController.createPaymentUrl);
router.get('/vnpay-ipn', paymentController.vnpayIpn);
router.get('/verify', paymentController.vnpayVerify);
router.get('/history', authGuard, paymentController.getMyPayments);

export default router;