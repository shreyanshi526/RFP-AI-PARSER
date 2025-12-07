import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Dashboard from './features/dashboard/components/Dashboard'
import RFPList from './features/rfp/components/RFPList'
import RFPChat from './features/rfp/components/RFPChat'
import RFPDetail from './features/rfp/components/RFPDetail'
import VendorList from './features/vendor/components/VendorList'
import ProposalList from './features/proposal/components/ProposalList'
import ProposalDetail from './features/proposal/components/ProposalDetail'
import ComparisonView from './features/proposal/components/ComparisonView'

function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* RFP Routes */}
        <Route path="/rfps" element={<RFPList />} />
        <Route path="/rfps/create" element={<RFPChat />} />
        <Route path="/rfps/:id" element={<RFPDetail />} />
        
        {/* Vendor Routes */}
        <Route path="/vendors" element={<VendorList />} />
        
        {/* Proposal Routes */}
        <Route path="/proposals" element={<ProposalList />} />
        <Route path="/proposals/:id" element={<ProposalDetail />} />
        <Route path="/rfps/:rfpId/compare" element={<ComparisonView />} />
        
        {/* 404 */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  )
}

export default AppRoutes

