import { Router } from 'express';
import rfpRoutes from './modules/rfp/rfp.routes';
import vendorRoutes from './modules/vendor/vendor.routes';
import proposalRoutes from './modules/proposal/proposal.routes';
import emailRoutes from './modules/email/email.routes';

const router = Router();

// API routes
router.use('/rfps', rfpRoutes);
router.use('/vendors', vendorRoutes);
router.use('/proposals', proposalRoutes);
router.use('/email', emailRoutes);

export default router;

