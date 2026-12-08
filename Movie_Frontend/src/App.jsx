import { Navbar }  from './components/Navbar/Navbar'
import {Routes, Route} from 'react-router-dom'
import { Home } from './pages/Home/Home'
import './App.css'
import FavoritesPage from './pages/FavoritesPage/FavoritesPage'

function App() {
  

  return (
    <>
      <Routes>
        <Route path='/' element={<Home />}></Route>
        <Route path='/favorites' element={<FavoritesPage />} />
      </Routes>
    </>
  )
}

export default App
