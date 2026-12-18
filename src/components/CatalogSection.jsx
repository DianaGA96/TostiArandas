import React, { useState, useMemo } from 'react';
import { ShoppingBag, Scale, MessageCircle, Sparkles } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/mockSeedData';

function formatMXN(value) {
  const num = Number(value);
  if (!num || Number.isNaN(num)) return null;
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(num);
}

export default function CatalogSection({ products, onOrderProduct }) {
  const [activeCategory, setActiveCategory] = useState('Todos');

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'Todos') return products;
    return products.filter((item) => item.category === activeCategory);
  }, [products, activeCategory]);

  return (
    <section id="catalogo" className="catalog-section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Sparkles size={14} />
            Catálogo TostyArandas
          </span>
          <h2 className="section-title">Frituras irresistibles para cada antojo y celebración</h2>
          <p className="section-subtitle">
            Elige tus botanas favoritas en menudeo o arma tu surtido de mayoreo. Haz clic en{' '}
            <strong>Ordenar / Cotizar</strong> para enviarnos tu pedido directo por WhatsApp.
          </p>
        </div>

        <div className="category-tabs" role="tablist" aria-label="Categorías de productos">
          {PRODUCT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              className={`category-tab ${activeCategory === category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '3rem 1.5rem',
              background: '#fff',
              borderRadius: 'var(--radius-lg)',
              border: '1.5px dashed var(--color-border-strong)',
            }}
          >
            <img
              src="/images/logo-variants/mascot-outline-orange.png"
              alt="TostyArandas"
              width="92"
              height="78"
              style={{ margin: '0 auto 0.85rem', opacity: 0.9 }}
            />
            <p style={{ fontWeight: 700, margin: '0 0 0.35rem' }}>
              No hay productos registrados en esta categoría por el momento.
            </p>
            <p style={{ color: 'var(--color-text-muted)', margin: 0, fontSize: '0.92rem' }}>
              Puedes ver todas las categorías o cotizar un surtido personalizado por WhatsApp.
            </p>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => {
              const retailFormatted = formatMXN(product.price);
              const wholesaleFormatted = formatMXN(product.wholesalePrice);

              return (
                <article key={product.id} className="product-card">
                  <div className="product-media">
                    <img
                      src={product.imageUrl || '/images/papas-clasicas.jpg'}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      width="480"
                      height="360"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/papas-clasicas.jpg';
                      }}
                    />
                    {product.tag && (
                      <span className="product-badge">
                        <img
                          src="/images/logo-variants/mascot-solid-yellow.png"
                          alt=""
                          aria-hidden="true"
                          className="product-badge-mascot"
                          width="18"
                          height="15"
                          loading="lazy"
                          decoding="async"
                        />
                        <span>{product.tag}</span>
                      </span>
                    )}
                    {product.showPrice && retailFormatted && (
                      <span className="product-price-chip">{retailFormatted}</span>
                    )}
                  </div>

                  <div className="product-body">
                    <span className="product-category-label">{product.category}</span>
                    <h3 className="product-name">{product.name}</h3>

                    {product.weight && (
                      <div className="product-weight">
                        <Scale size={14} />
                        <span>{product.weight}</span>
                      </div>
                    )}

                    <p className="product-desc">{product.description}</p>

                    <div className="product-footer">
                      {product.showPrice && wholesaleFormatted ? (
                        <div className="product-wholesale-hint">
                          Precio mayoreo desde {wholesaleFormatted}
                        </div>
                      ) : (
                        <div className="product-wholesale-hint">
                          Cotización especial en menudeo y mayoreo
                        </div>
                      )}

                      <button
                        type="button"
                        className="btn btn-primary btn-block"
                        onClick={() => onOrderProduct(product)}
                      >
                        <MessageCircle size={17} />
                        <span>Ordenar / Cotizar</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
