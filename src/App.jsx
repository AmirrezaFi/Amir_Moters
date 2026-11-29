import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Cars from './pages/Cars.jsx'
import CarDetail from './pages/CarDetail.jsx'
import NotFound from './pages/NotFound.jsx'
import Auth from './pages/Auth.jsx'
import Cart from './pages/Cart.jsx'
import Profile from './pages/Profile.jsx'
import { Compare, Wishlist } from './pages/Lists.jsx'
import Admin from './pages/Admin.jsx'
import { About, Contact, Faq } from './pages/Static.jsx'
import { useAuth } from './lib/auth.jsx'
import { usePrefs } from './lib/i18n.jsx'
function Guard({ children, admin }) {
  const { user } = useAuth(), loc = useLocation(), { t } = usePrefs()
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  if (admin && user.role !== 'admin') return <div className="py-32 text-center"><h1 className="text-5xl font-extrabold text-gold">403</h1><p className="mt-3">{t('forbidden')}</p></div>
  return children
}
export default function App() {
  const g = el => <Guard>{el}</Guard>
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cars" element={<Cars />} />
          <Route path="/cars/:id" element={<CarDetail />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth register />} />
          <Route path="/cart" element={g(<Cart />)} />
          <Route path="/profile" element={g(<Profile />)} />
          <Route path="/compare" element={g(<Compare />)} />
          <Route path="/wishlist" element={g(<Wishlist />)} />
          <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
