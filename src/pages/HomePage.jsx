import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import CatalogSection from '../components/CatalogSection';
import WholesaleVenuesSection from '../components/WholesaleVenuesSection';
import CoverageSection from '../components/CoverageSection';
import Footer from '../components/Footer';
import OrderBuilderModal from '../components/OrderBuilderModal';
import { DraftBanner, DraftToast } from '../components/DraftBanner';
import { isDraftMode } from '../config/draftMode';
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
  const [draftToastMessage, setDraftToastMessage] = useState('');
  const toastTimerRef = useRef(null);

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
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showDraftNotice = useCallback(
    (actionType) => {
      const phone = settings.phoneDisplay || '348 104 6705';
      const messages = {
        call: `Modo borrador visual — en la versión final este botón marcará al ${phone}.`,
        whatsapp: `Modo borrador visual — en la versión final este botón enviará el mensaje directo a tu WhatsApp (${phone}).`,
        social: 'Modo borrador visual — aquí se enlazarán tus redes sociales oficiales.',
        admin: 'Modo borrador visual — el panel administrativo se habilitará en la versión final.',
      };
      const text = messages[actionType] || messages.whatsapp;
      setDraftToastMessage(text);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setDraftToastMessage(''), 4000);
    },
    [settings.phoneDisplay]
  );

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
      {isDraftMode && <DraftBanner />}

      <Navbar
        settings={settings}
        isDraftMode={isDraftMode}
        onDraftAction={showDraftNotice}
        onOpenOrderModal={openOrderModal}
      />

      <main>
        <HeroSection
          settings={settings}
          isDraftMode={isDraftMode}
          onDraftAction={showDraftNotice}
          onOpenOrderModal={openOrderModal}
        />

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
          isDraftMode={isDraftMode}
          onDraftAction={showDraftNotice}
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
          isDraftMode={isDraftMode}
          onDraftAction={showDraftNotice}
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
        isDraftMode={isDraftMode}
        onDraftAction={showDraftNotice}
        onOpenOrderModal={openOrderModal}
        onGoAdmin={onNavigateAdmin}
      />

      <button
        type="button"
        className="floating-whatsapp"
        onClick={() => openOrderModal({})}
        aria-label="Abrir constructor de pedido por WhatsApp"
      >
        <img
          src="/images/logo-variants/mascot-nav.png"
          alt=""
          aria-hidden="true"
          className="floating-wa-mascot"
          width="30"
          height="25"
        />
        <MessageCircle size={19} />
        <span>Pedir por WhatsApp</span>
      </button>

      <OrderBuilderModal
        isOpen={orderModal.open}
        onClose={() => setOrderModal((prev) => ({ ...prev, open: false }))}
        products={products}
        settings={settings}
        isDraftMode={isDraftMode}
        onDraftAction={showDraftNotice}
        initialProduct={orderModal.product}
        initialOrderType={orderModal.orderType}
        initialEventPackage={orderModal.eventPackage}
        initialLocation={orderModal.location}
      />

      {isDraftMode && (
        <DraftToast
          message={draftToastMessage}
          onClose={() => setDraftToastMessage('')}
        />
      )}
    </div>
  );
}
