import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routes'
import { Toaster } from './components/common/Toaster'

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <Toaster />
    </BrowserRouter>
  )
}

export default App

