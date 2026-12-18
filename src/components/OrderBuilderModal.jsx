import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  Phone,
  Calendar,
  Clock,
  MapPin,
  Package,
} from 'lucide-react';

const EVENT_SIZE_OPTIONS = ['Ninguno', '100 personas', '500 personas', '1,000+ personas'];

const LOCATION_CHIPS = [
  'Arandas Centro',
  'Tepatitlán (Tepa)',
  'Santa María del Valle',
  'Santiaguito',
  'San Ignacio Cerro Gordo',
];

export default function OrderBuilderModal({
  isOpen,
  onClose,
  products,
  settings,
  isDraftMode = false,
  onDraftAction,
  initialProduct = null,
  initialOrderType = 'Menudeo',
  initialEventPackage = 'Ninguno',
  initialLocation = '',
}) {
  const [orderType, setOrderType] = useState(initialOrderType);
  const [eventPackage, setEventPackage] = useState(initialEventPackage);
  const [selectedItems, setSelectedItems] = useState([]);
  const [productToAdd, setProductToAdd] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [location, setLocation] = useState(initialLocation);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setValidationError('');
    setOrderType(initialOrderType || 'Menudeo');
    setEventPackage(initialEventPackage || 'Ninguno');
    if (initialLocation) {
      setLocation(initialLocation);
    }

    if (initialProduct) {
      setSelectedItems([{ product: initialProduct, qty: 1 }]);
      if (initialProduct.category === 'Paquetes para Eventos') {
        setOrderType('Mayoreo / Evento');
      }
    } else {
      setSelectedItems([]);
    }

    if (products.length > 0) {
      setProductToAdd(products[0].id);
    }
  }, [isOpen, initialProduct, initialOrderType, initialEventPackage, initialLocation, products]);

  // Cerrar con tecla Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleAddProduct = () => {
    if (!productToAdd) return;
    const found = products.find((p) => p.id === productToAdd);
    if (!found) return;
    setSelectedItems((prev) => {
      const exists = prev.find((item) => item.product.id === found.id);
      if (exists) {
        return prev.map((item) =>
          item.product.id === found.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { product: found, qty: 1 }];
    });
  };

  const updateQty = (productId, delta) => {
    setSelectedItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (productId) => {
    setSelectedItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const formattedMessage = useMemo(() => {
    const lines = [
      '¡Hola *TostyArandas*! Quiero realizar un pedido / cotización:',
      '',
      `*Tipo de pedido:* ${orderType}`,
    ];

    if (eventPackage && eventPackage !== 'Ninguno') {
      lines.push(`*Paquete para evento:* ${eventPackage}`);
    }

    if (selectedItems.length > 0) {
      lines.push('');
      lines.push('*Productos seleccionados:*');
      selectedItems.forEach(({ product, qty }) => {
        const weightPart = product.weight ? ` (${product.weight})` : '';
        lines.push(`• ${qty}x ${product.name}${weightPart}`);
      });
    }

    lines.push('');
    if (customerName.trim()) {
      lines.push(`*Nombre:* ${customerName.trim()}`);
    }
    lines.push(
      `*Ubicación / Municipio / Ranchería:* ${location.trim() || 'Por confirmar'}`
    );
    lines.push(`*Fecha deseada:* ${deliveryDate || 'Por confirmar'}`);
    lines.push(`*Horario aproximado:* ${deliveryTime || 'Por confirmar'}`);

    if (notes.trim()) {
      lines.push(`*Notas adicionales:* ${notes.trim()}`);
    }

    lines.push('');
    lines.push('¡Gracias! Quedo al pendiente de su confirmación.');
    return lines.join('\n');
  }, [orderType, eventPackage, selectedItems, customerName, location, deliveryDate, deliveryTime, notes]);

  if (!isOpen) return null;

  const handleSendWhatsApp = (e) => {
    e.preventDefault();
    if (isDraftMode) {
      onDraftAction?.('whatsapp');
      return;
    }
    if (selectedItems.length === 0 && eventPackage === 'Ninguno') {
      setValidationError('Agrega al menos un producto o selecciona un tamaño de paquete para evento.');
      return;
    }
    if (!location.trim()) {
      setValidationError('Indica tu municipio, colonia, salón de fiestas o ranchería de entrega.');
      return;
    }

    setValidationError('');
    const number = settings.whatsappNumber || '523481046705';
    const url = `https://wa.me/${number}?text=${encodeURIComponent(formattedMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const telHref = `tel:+${settings.phoneRaw || '523481046705'}`;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-brand">
            <img
              src="/images/logo-variants/mascot-nav.png"
              alt=""
              aria-hidden="true"
              className="modal-header-mascot"
              width="54"
              height="46"
            />
            <div>
              <h3 id="order-modal-title">Armar Pedido / Cotización</h3>
              <p>Envía tu resumen estructurado directo al WhatsApp de TostyArandas</p>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Cerrar ventana"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSendWhatsApp} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
          <div className="modal-body">
            {validationError && <div className="alert-banner alert-error">{validationError}</div>}

            {/* Tipo de pedido */}
            <div className="form-field">
              <label>1. Tipo de pedido</label>
              <div className="segmented-control">
                {['Menudeo', 'Mayoreo / Evento'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`segmented-btn ${orderType === type ? 'active' : ''}`}
                    onClick={() => setOrderType(type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Tamaño de paquete para eventos */}
            <div className="form-field">
              <label>
                <Package size={14} style={{ display: 'inline', marginRight: '5px' }} />
                2. Paquete para Evento (opcional)
              </label>
              <div className="quick-chips">
                {EVENT_SIZE_OPTIONS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`quick-chip ${eventPackage === size ? 'active' : ''}`}
                    onClick={() => {
                      setEventPackage(size);
                      if (size !== 'Ninguno') setOrderType('Mayoreo / Evento');
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Selección de productos */}
            <div className="form-field">
              <label htmlFor="order-product-select">3. Productos de TostyArandas</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <select
                  id="order-product-select"
                  className="form-select"
                  value={productToAdd}
                  onChange={(e) => setProductToAdd(e.target.value)}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.weight ? `— ${p.weight}` : ''}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleAddProduct}
                >
                  <Plus size={16} />
                  <span>Agregar</span>
                </button>
              </div>

              {selectedItems.length > 0 && (
                <div className="order-items-list" style={{ marginTop: '0.5rem' }}>
                  {selectedItems.map(({ product, qty }) => (
                    <div key={product.id} className="order-item-row">
                      <div className="order-item-info">
                        <div className="order-item-name">{product.name}</div>
                        <div className="order-item-weight">{product.weight}</div>
                      </div>
                      <div className="qty-controls">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Disminuir cantidad de ${product.name}`}
                          onClick={() => updateQty(product.id, -1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="qty-value">{qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Aumentar cantidad de ${product.name}`}
                          onClick={() => updateQty(product.id, 1)}
                        >
                          <Plus size={14} />
                        </button>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Quitar ${product.name}`}
                          onClick={() => removeItem(product.id)}
                          style={{ color: 'var(--color-danger)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Ubicación y nombre */}
            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="order-location">
                  <MapPin size={14} style={{ display: 'inline', marginRight: '4px' }} />
                  4. Municipio, Salón o Ranchería *
                </label>
                <input
                  id="order-location"
                  type="text"
                  className="form-input"
                  placeholder="Ej. Arandas Centro / Salón Hacienda Los Altos"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
                <div className="quick-chips">
                  {LOCATION_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      className={`quick-chip ${location === chip ? 'active' : ''}`}
                      onClick={() => setLocation(chip)}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="order-customer-name">Tu nombre (opcional)</label>
                <input
                  id="order-customer-name"
                  type="text"
                  className="form-input"
                  placeholder="Ej. María González"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
            </div>

            {/* Fecha y hora deseada */}
            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="order-date">
                  <Calendar size={14} style={{ display: 'inline', marginRight: '4px' }} />
                  Fecha de entrega deseada
                </label>
                <input
                  id="order-date"
                  type="date"
                  className="form-input"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="order-time">
                  <Clock size={14} style={{ display: 'inline', marginRight: '4px' }} />
                  Hora aproximada
                </label>
                <input
                  id="order-time"
                  type="time"
                  className="form-input"
                  value={deliveryTime}
                  onChange={(e) => setDeliveryTime(e.target.value)}
                />
              </div>
            </div>

            {/* Notas */}
            <div className="form-field">
              <label htmlFor="order-notes">Notas o sabores preferidos (opcional)</label>
              <textarea
                id="order-notes"
                rows={2}
                className="form-textarea"
                placeholder="Ej. Mitad sin picante, entrega antes de las 4 pm en puerta lateral del salón..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {/* Vista previa del mensaje de WhatsApp */}
            <div className="form-field">
              <label>Vista previa del mensaje de WhatsApp</label>
              <div className="wa-preview-box">{formattedMessage}</div>
            </div>
          </div>

          <div className="modal-footer">
            <a
              href={telHref}
              className="btn btn-call btn-sm"
              onClick={(e) => {
                if (isDraftMode) {
                  e.preventDefault();
                  onDraftAction?.('call');
                }
              }}
            >
              <Phone size={16} />
              <span>Prefiero llamar ({settings.phoneDisplay || '348 104 6705'})</span>
            </a>

            <button type="submit" className="btn btn-whatsapp">
              <MessageCircle size={18} />
              <span>Enviar Pedido por WhatsApp</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
