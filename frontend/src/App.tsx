import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from '@/pages/Home';
import BeadDetail from '@/pages/BeadDetail';
import BeadForm from '@/pages/BeadForm';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/bead/new" element={<BeadForm />} />
        <Route path="/bead/:id" element={<BeadDetail />} />
        <Route path="/bead/:id/edit" element={<BeadForm />} />
      </Routes>
    </Router>
  );
}
