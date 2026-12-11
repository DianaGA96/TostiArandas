import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import CatalogSection from '../components/CatalogSection';
import WholesaleVenuesSection from '../components/WholesaleVenuesSection';
import CoverageSection from '../components/CoverageSection';
import Footer from '../components/Footer';
import OrderBuilderModal from '../components/OrderBuilderModal';
import {
  getProducts,
  getVenues,
  getRoutes,
  getSettings,
  getCoverageMunicipalities,
  buildDefaultCoverageMap,
} from '../services/firestoreService';
import {
  MOCK_PRODUCTS,
  MOCK_VENUES,
  MOCK_ROUTES,
  DEFAULT_SETTINGS,
} from '../data/mockSeedData';

export default function HomePage({ onNavigateAdmin }) {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [venues, setVenues] = useState(MOCK_VENUES);
  const [routes, setRoutes] = useState(MOCK_ROUTES);
  const [coverageList, setCoverageList] = useState(() => buildDefaultCoverageMap());
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const [orderModal, setOrderModal] = useState({
    open: false,
    product: null,
    orderType: 'Menudeo',
    eventPackage: 'Ninguno',
    location: '',
  });

  useEffect(() => {
    let mounted = true;
    async function loadStorefrontData() {
      const [
        loadedProducts,
        loadedVenues,
        loadedRoutes,
        loadedCoverage,
        loadedSettings,
      ] = await Promise.all([
        getProducts(),
        getVenues(),
        getRoutes(),
        getCoverageMunicipalities(),
        getSettings(),
      ]);
      if (!mounted) return;
      setProducts(loadedProducts);
      setVenues(loadedVenues);
      setRoutes(loadedRoutes);
      setCoverageList(loadedCoverage);
      setSettings(loadedSettings);
    }
    loadStorefrontData();
    return () => {
      mounted = false;
    };
  }, []);

  const openOrderModal = ({
    product = null,
    orderType = 'Menudeo',
    eventPackage = 'Ninguno',
    location = '',
  } = {}) => {
    setOrderModal({
      open: true,
      product,
      orderType,
      eventPackage,
      location,
    });
  };

  return (
    <div>
      <Navbar settings={settings} onOpenOrderModal={openOrderModal} />

      <main>
        <HeroSection settings={settings} onOpenOrderModal={openOrderModal} />

        <CatalogSection
          products={products}
          onOrderProduct={(product) =>
            openOrderModal({
              product,
              orderType:
                product.category === 'Paquetes para Eventos'
                  ? 'Mayoreo / Evento'
                  : 'Menudeo',
            })
          }
        />

        <WholesaleVenuesSection
          venues={venues}
          settings={settings}
          onSelectEventPackage={(guests) =>
            openOrderModal({
              orderType: 'Mayoreo / Evento',
              eventPackage: guests,
            })
          }
        />

        <CoverageSection
          routes={routes}
          coverageList={coverageList}
          settings={settings}
          onVerifyCoverage={(selectedLocation = '') =>
            openOrderModal({
              orderType: 'Mayoreo / Evento',
              location: selectedLocation,
            })
          }
        />
      </main>

      <Footer
        settings={settings}
        onOpenOrderModal={openOrderModal}
        onGoAdmin={onNavigateAdmin}
      />

      <button
        type="button"
        className="floating-whatsapp"
        onClick={() => openOrderModal({})}
        aria-label="Abrir constructor de pedido por WhatsApp"
      >
        <MessageCircle size={20} />
        <span>Pedir por WhatsApp</span>
      </button>

      <OrderBuilderModal
        isOpen={orderModal.open}
        onClose={() => setOrderModal((prev) => ({ ...prev, open: false }))}
        products={products}
        settings={settings}
        initialProduct={orderModal.product}
        initialOrderType={orderModal.orderType}
        initialEventPackage={orderModal.eventPackage}
        initialLocation={orderModal.location}
      />
    </div>
  );
}
