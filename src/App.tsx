import { Route, Routes } from 'react-router'
import { ContentPage } from './pages/ContentPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/docs/*" element={<ContentPage kind="docs" />} />
      <Route path="/guides/*" element={<ContentPage kind="guides" />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
