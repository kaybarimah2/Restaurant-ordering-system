import React, { useEffect } from 'react';
import { Phone, Mail, MapPin, MessageSquare, Compass, Send } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const About = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const storyReveal = useScrollReveal();
  const contactReveal = useScrollReveal();

  return (
    <div style={styles.pageBackground} className="page-fade-in">
      
      {/* 3. Hero / Wide Banner Image Section */}
      <div style={styles.heroBanner}>
        <div style={styles.heroOverlay}></div>
      </div>

      <div style={styles.aboutContainer} className="about-container">
        
        {/* 4. Brand Intro Headline Area */}
        <div style={styles.brandTitleArea}>
          <h1 style={styles.brandTitle}>RoyalSuite Restaurant</h1>
        </div>

        {/* 5. Introductory Paragraph Block */}
        <div style={styles.introParagraphWrapper}>
          <p style={styles.introParagraph}>
            At RoyalSuite, we don’t just serve food, we decode taste, plate by plate. 
            From sizzling Ghanaian classics to signature dishes you won’t find anywhere else, 
            this is where flavor meets soul.
          </p>
          <p style={styles.introParagraph}>
            Pull up a seat. Your next favorite meal is waiting.
          </p>
        </div>

        {/* 6. Main About Story Section */}
        <div
          ref={storyReveal.ref}
          style={styles.storySection}
          className={`reveal-on-scroll ${storyReveal.isVisible ? 'is-visible' : ''}`}
        >
          <h2 style={styles.storyHeading}>About Us</h2>
          
          {/* 7. About Text Paragraphs with inline Mission / Vision */}
          <div style={styles.storyBody}>
            <p style={styles.storyText}>
              At RoyalSuite, we believe great food is more than just taste, it’s an experience. 
              Located in the heart of Ghana, we serve a curated menu that blends local flavors with global inspiration. 
              We work closely with local farmers and suppliers to secure fresh, premium ingredients daily.
            </p>
            <p style={styles.storyText}>
              Whether you’re craving authentic Ghanaian dishes, modern fusion meals, or something freshly unique, 
              RoyalSuite is your go-to culinary destination. Our chefs are dedicated to creating memorable plates 
              that combine tradition with contemporary creativity.
            </p>
            <p style={styles.storyText}>
              We’re more than a restaurant. We’re a space where friends gather, families connect, and food lovers 
              explore bold tastes in a warm, welcoming atmosphere. Every plate is a code carefully crafted to unlock 
              joy, comfort, and a little surprise.
            </p>
            
            {/* 8. Mission & Vision integrated in the text flow */}
            <p style={styles.storyText}>
              <strong>Our mission is to</strong> serve delicious, high-quality meals that celebrate Ghanaian heritage 
              and global creativity one plate at a time, ensuring every guest feels like royalty.
            </p>
            <p style={styles.storyText}>
              <strong>Our vision is to</strong> become a leading restaurant brand in Ghana — known for innovation, 
              authenticity, and the power of food to bring people together.
            </p>
          </div>
        </div>

        {/* 9. Contact + Map Block (Two-Column Feature Block) */}
        <div
          ref={contactReveal.ref}
          style={styles.contactMapBlock}
          className={`about-contact-map-block reveal-on-scroll ${contactReveal.isVisible ? 'is-visible' : ''}`}
        >
          
          {/* Left Column: Contact details */}
          <div style={styles.contactColumn}>
            
            <div style={styles.contactGroup}>
              <h3 style={styles.contactLabel}>
                <Phone size={16} style={styles.contactLabelIcon} /> Call
              </h3>
              <div style={styles.phoneList}>
                <a href="tel:0530491222" style={styles.contactValue}>053 049 1222</a>
                <a href="tel:0201033745" style={styles.contactValue}>020 103 3745</a>
                <a href="tel:0550756275" style={styles.contactValue}>055 075 6275</a>
              </div>
            </div>

            <div style={styles.contactGroup}>
              <h3 style={styles.contactLabel}>
                <MessageSquare size={16} style={styles.contactLabelIcon} /> WhatsApp
              </h3>
              <a href="https://wa.me/233530491222" target="_blank" rel="noreferrer" style={styles.contactValue}>
                +233 53 049 1222
              </a>
            </div>

            <div style={styles.contactGroup}>
              <h3 style={styles.contactLabel}>
                <Mail size={16} style={styles.contactLabelIcon} /> Email
              </h3>
              <a href="mailto:info@royalsuite.com" style={styles.contactValue}>
                info@royalsuite.com
              </a>
            </div>

            <div style={styles.contactGroup}>
              <h3 style={styles.contactLabel}>
                <Compass size={16} style={styles.contactLabelIcon} /> Follow Us
              </h3>
              <div className="flex gap-3" style={{ marginTop: '4px' }}>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" style={styles.socialLink}>Instagram</a>
                <span style={styles.socialSeparator}>/</span>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" style={styles.socialLink}>Facebook</a>
                <span style={styles.socialSeparator}>/</span>
                <a href="https://tiktok.com" target="_blank" rel="noreferrer" style={styles.socialLink}>TikTok</a>
              </div>
            </div>

          </div>

          {/* Right Column: Google Maps Embed */}
          <div style={styles.mapColumn}>
            <div style={styles.mapWrapper}>
              <iframe
                title="RoyalSuite Restaurant Madina Location"
                src="https://maps.google.com/maps?q=Madina%20Ritz%20Junction,%20Accra,%20Ghana&t=&z=15&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
              ></iframe>
            </div>
            <div style={styles.mapLocationInfo}>
              <MapPin size={16} style={{ marginRight: '6px', color: '#E53238' }} />
              <span>Madina-Ritz Junction, Ashaley Botwe Road, Accra, Ghana</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

const styles = {
  pageBackground: {
    backgroundColor: '#F7F7F5', // Warm off-white
    minHeight: '100vh',
    width: '100%',
    paddingBottom: '80px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  heroBanner: {
    width: '100%',
    height: '350px', // Horizontal banner height 300-500px
    backgroundImage: 'url("https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1600&auto=format&fit=crop&q=80")',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    borderBottom: '1px solid #EAEAEA',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
  },
  aboutContainer: {
    maxWidth: '1200px', // Content container width 1180px–1280px centered
    margin: '0 auto',
    padding: '0 40px',
  },
  brandTitleArea: {
    marginTop: '32px',
    marginBottom: '16px',
    textAlign: 'left',
  },
  brandTitle: {
    fontSize: '40px', // 30-42px bold
    fontWeight: 800,
    color: '#111111',
    margin: 0,
    letterSpacing: '-0.02em',
  },
  introParagraphWrapper: {
    marginBottom: '38px',
    textAlign: 'left',
    maxWidth: '850px', // Comfortable reading width
  },
  introParagraph: {
    fontSize: '19px', // 17-20px
    lineHeight: 1.75, // 1.6-1.8
    color: '#111111',
    fontWeight: 500,
    margin: '0 0 16px',
  },
  storySection: {
    borderTop: '1px solid #EAEAEA',
    paddingTop: '32px',
    marginBottom: '40px',
    textAlign: 'left',
  },
  storyHeading: {
    fontSize: '30px', // 28-36px
    fontWeight: 800,
    color: '#111111',
    marginBottom: '20px',
  },
  storyBody: {
    maxWidth: '850px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px', // Paragraph-to-paragraph gap
  },
  storyText: {
    fontSize: '16px', // 15-18px
    lineHeight: 1.75, // 1.7-1.8
    color: '#555555', // Medium gray
    margin: 0,
  },
  contactMapBlock: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.3fr', // Two column structure
    gap: '30px', // Column gap
    backgroundColor: '#FFFFFF', // White card surface
    borderRadius: '18px',
    border: '1px solid #ECECEC',
    padding: '28px', // Inner padding
    marginTop: '45px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
    textAlign: 'left',
  },
  contactColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  contactGroup: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  contactLabel: {
    fontSize: '15px', // 14-16px labels
    fontWeight: 700,
    color: '#333333',
    margin: '0 0 8px',
    display: 'flex',
    alignItems: 'center',
  },
  contactLabelIcon: {
    marginRight: '6px',
    color: '#E53238', // Brand red accent icon
  },
  phoneList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  contactValue: {
    fontSize: '16px', // 15-18px values
    fontWeight: 600,
    color: '#111111',
    textDecoration: 'none',
    transition: 'color 180ms ease',
  },
  socialLink: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#111111',
    textDecoration: 'none',
    transition: 'color 180ms ease',
  },
  socialSeparator: {
    color: '#cbd5e1',
    fontSize: '0.95rem',
  },
  mapColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  mapWrapper: {
    height: '320px', // 280-360px height
    borderRadius: '16px',
    overflow: 'hidden',
    border: '1px solid #EAEAEA',
  },
  mapLocationInfo: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '13px',
    color: '#555555',
    paddingLeft: '4px',
  },
};

export default About;
