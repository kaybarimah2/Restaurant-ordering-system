import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Coffee, MapPin, Phone, Mail, Calendar, Users, Clock, CheckCircle } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const LandingPage = () => {
  const navigate = useNavigate();

  const teasersReveal = useScrollReveal();
  const galleryReveal = useScrollReveal();
  const aboutReveal = useScrollReveal();
  const promoReveal = useScrollReveal();
  const footerReveal = useScrollReveal();

  const handleTeaserClick = () => {
    navigate('/menu');
  };

  const scrollToTeasers = () => {
    const element = document.getElementById('category-teasers');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="page-fade-in">
      {/* Hero Section (Exactly 600px tall) */}
      <section className="hero-section">
        <div className="container" style={{ maxWidth: '800px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h1 className="hero-title">Savor the Grandeur<br />of Fine Dining</h1>
          <p className="hero-subtitle">
            RoyalSuite serves you the most elegant gastronomic experience. 
            We prepare fresh, hand-selected dishes designed to offer an exceptional dining experience.
          </p>
          <Link to="/menu" className="hero-btn">
            View Menu
          </Link>
          
          {/* Scroll Down Arrow Indicator */}
          <div className="hero-arrow" onClick={scrollToTeasers} title="Scroll Down">
            <svg viewBox="0 0 24 24" width="30" height="30" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </div>
      </section>

      {/* Category Teaser Cards Section (Separate section below Hero, padding 70px 50px) */}
      <section
        id="category-teasers"
        ref={teasersReveal.ref}
        className={`category-teaser-section reveal-on-scroll ${teasersReveal.isVisible ? 'is-visible' : ''}`}
      >
        <div className="container">
          <div className="category-teaser-grid">
            <div className="teaser-card" onClick={handleTeaserClick}>
              <h3 style={{ color: 'hsl(var(--accent-gold))' }}>Signature Starters</h3>
              <p>Begin your feast with our handcrafted small plates, featuring crispy vegetable spring rolls and savory wings.</p>
            </div>
            <div className="teaser-card" onClick={handleTeaserClick}>
              <h3 style={{ color: 'hsl(var(--accent-gold))' }}>Royal Entrées</h3>
              <p>Indulge in our hearty main courses, including seared Atlantic salmon, gourmet beef burgers, and creamy pastas.</p>
            </div>
            <div className="teaser-card" onClick={handleTeaserClick}>
              <h3 style={{ color: 'hsl(var(--accent-gold))' }}>Grand Desserts</h3>
              <p>Conclude your dining experience with our sweet selections, featuring warm molten lava cakes and cheesecakes.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section
        ref={galleryReveal.ref}
        className={`container reveal-on-scroll ${galleryReveal.isVisible ? 'is-visible' : ''}`}
        style={{ padding: '5rem 1.5rem 2.5rem' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2>From Our Kitchen</h2>
          <p>A visual journey through the signature flavors of RoyalSuite.</p>
        </div>
        <div className="gallery-grid">
          <img 
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60" 
            alt="Royal Beef Burger" 
            className="gallery-img"
            onClick={handleTeaserClick}
          />
          <img
            src="https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&auto=format&fit=crop&q=60"
            alt="Grilled Atlantic Salmon"
            className="gallery-img"
            onClick={handleTeaserClick}
          />
          <img 
            src="https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=500&auto=format&fit=crop&q=60" 
            alt="Creamy Alfredo Pasta" 
            className="gallery-img"
            onClick={handleTeaserClick}
          />
          <img 
            src="https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&auto=format&fit=crop&q=60" 
            alt="Chocolate Lava Cake" 
            className="gallery-img"
            onClick={handleTeaserClick}
          />
        </div>
      </section>

      {/* About Section (Wix replica layout, height 500-650px) */}
      <section
        ref={aboutReveal.ref}
        className={`about-outer-container reveal-on-scroll ${aboutReveal.isVisible ? 'is-visible' : ''}`}
      >
        <div className="about-section">
          <div className="about-image"></div>
          <div className="about-content">
            <h2 className="about-title">Fresh.<br />Flavorful.<br />Unforgettable.</h2>
            <p className="about-tagline">Bringing you the authentic tastes of Ghana - to your table</p>
            <p className="about-desc">
              Indulge in the rich culinary heritage of Ghana with our diverse range of dishes. 
              Our commitment to quality and tradition ensures that every meal is a celebration of local flavors.
            </p>
          </div>
        </div>
      </section>

      {/* Delivery & Order Promo Section (Clean Centered Promo Block) */}
      <section
        ref={promoReveal.ref}
        className={`reveal-on-scroll ${promoReveal.isVisible ? 'is-visible' : ''}`}
        style={{ padding: '6rem 1.5rem', backgroundColor: 'hsl(var(--bg-secondary))' }}
      >
        <div className="container" style={{ maxWidth: '800px', textAlign: 'center', padding: '3rem 2rem', backgroundColor: 'white', borderRadius: '16px', border: '1px solid hsl(var(--border-color))', color: 'black' }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '1.5rem', color: 'black' }}>Experience Gastronomy At Your Doorstep</h2>
          <p style={{ color: '#555555', fontSize: '1.05rem', lineHeight: '1.6', marginBottom: '2rem', maxWidth: '600px', marginLeft: 'auto', marginRight: 'auto' }}>
            Indulge in the convenience of fast home delivery or easy pickup. 
            We carefully pack and deliver your hot entrees, signatures, and desserts directly from our kitchen.
          </p>
          <Link to="/order-online" className="reservation-btn" style={{ textDecoration: 'none', margin: '0 auto', display: 'inline-flex' }}>
            Order Online Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer
        ref={footerReveal.ref}
        className={`footer reveal-on-scroll ${footerReveal.isVisible ? 'is-visible' : ''}`}
      >
        <div className="container footer-grid">
          <div>
            <h3 style={{ color: 'white', marginBottom: '1rem' }}>RoyalSuite Madina</h3>
            <span className="badge badge-completed" style={{ marginBottom: '1rem' }}>Accepting Orders</span>
            <p style={{ fontSize: '0.85rem', lineHeight: '1.5' }}>
              Your premium neighborhood culinary destination serving fresh local soups, grills, smoothies, and classic continental dishes.
            </p>
          </div>
          <div>
            <h4 style={{ color: 'white', marginBottom: '1rem' }}>Quick Contacts</h4>
            <div className="flex align-center gap-2" style={{ marginBottom: '0.5rem' }}>
              <Phone size={16} style={{ color: 'hsl(var(--accent-gold))' }} />
              <span>+233 50 123 4567</span>
            </div>
            <div className="flex align-center gap-2" style={{ marginBottom: '0.5rem' }}>
              <Mail size={16} style={{ color: 'hsl(var(--accent-gold))' }} />
              <span>info@royalsuite.com</span>
            </div>
            <div className="flex align-center gap-2">
              <MapPin size={16} style={{ color: 'hsl(var(--accent-gold))' }} />
              <span>Madina Main Road, Accra, Ghana</span>
            </div>
          </div>
          <div>
            <h4 style={{ color: 'white', marginBottom: '1rem' }}>Operating Hours</h4>
            <p style={{ marginBottom: '0.25rem' }}>Monday - Saturday: <strong>11:00 AM - 10:00 PM</strong></p>
            <p>Sunday: <strong>12:00 PM - 9:00 PM</strong></p>
          </div>
        </div>
        <div className="container" style={{ textAlign: 'center', borderTop: '1px solid hsl(var(--border-color))', marginTop: '3rem', paddingTop: '1.5rem', color: 'hsl(var(--text-muted))', fontSize: '0.8rem' }}>
          &copy; {new Date().getFullYear()} RoyalSuite Restaurant. CPEN 208 Software Engineering Project. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
