import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Quotations from './pages/Quotations';
import Sales from './pages/Sales';
import Invoices from './pages/Invoices';

export default function App() {
    return (
        <AppProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Layout />}>
                        <Route index element={<Dashboard />} />
                        <Route path="productos" element={<Products />} />
                        <Route path="cotizaciones" element={<Quotations />} />
                        <Route path="ventas" element={<Sales />} />
                        <Route path="facturas" element={<Invoices />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </AppProvider>
    );
}
