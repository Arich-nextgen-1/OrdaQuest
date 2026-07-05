import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import Landing from './pages/Landing'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Learning from './pages/Learning'
import LessonDetail from './pages/LessonDetail'
import QuizPage from './pages/QuizPage'
import AIChat from './pages/AIChat'
import MapPage from './pages/MapPage'
import Khans from './pages/Khans'
import Facts from './pages/Facts'
import Glossary from './pages/Glossary'
import Search from './pages/Search'
import Profile from './pages/Profile'
import AmbientEffects from './components/AmbientEffects'

export default function App() {
  const [userName, setUserName] = useState('')

  return (
    <BrowserRouter>
      <AmbientEffects />
      <Routes>
        <Route path="/" element={<Landing onEnter={setUserName} />} />
        <Route element={<Layout userName={userName} />}>
          <Route path="/dashboard" element={<Dashboard userName={userName} />} />
          <Route path="/learning" element={<Learning />} />
          <Route path="/lesson/:id" element={<LessonDetail />} />
          <Route path="/quiz/:id" element={<QuizPage />} />
          <Route path="/ai" element={<AIChat />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/khans" element={<Khans />} />
          <Route path="/facts" element={<Facts />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/search" element={<Search />} />
          <Route path="/profile" element={<Profile userName={userName} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
