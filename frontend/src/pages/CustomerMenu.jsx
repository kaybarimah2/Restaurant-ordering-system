import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

const CustomerMenu = () => {
  // Auto-scroll to top when page mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const menuData = [
    {
      category: 'Rice Dishes',
      items: [
        { name: 'Royal Crown Jollof', price: 75 },
        { name: 'Imperial Spiced Herb Fried Rice', price: 85 },
        { name: 'Sultana Steamed Basmati', price: 35 },
        { name: 'Gilded Beef Jollof Medley', price: 82 },
        { name: 'Sovereign Poultry Wings Jollof', price: 78 },
        { name: 'Golden Crusted Tilapia Jollof', price: 110 }
      ]
    },
    {
      category: 'Locals',
      items: [
        { name: 'Heritage Yam & Egg Sauté', price: 95 },
        { name: 'Madina Palava Platter', price: 105 },
        { name: 'Ritz Plantain Sensation', price: 105 },
        { name: 'Royal Banku & Grilled Tilapia', price: 145 },
        { name: 'Okro Sovereign Soup', price: 115 }
      ]
    },
    {
      category: 'Sauce/Salad',
      items: [
        { name: 'Signature Garden Sauté', price: 48 },
        { name: 'Royal Caesar Herb Salad', price: 52 },
        { name: 'Fiery Tomato Sizzler Sauce', price: 22 }
      ]
    },
    {
      category: 'Smoothies/Shawarma',
      items: [
        { name: 'Sunset Passion Mango Blend', price: 62 },
        { name: 'Emerald Mint Ginger Elixir', price: 48 },
        { name: 'Spiced Chicken Wrap Sensation', price: 54 },
        { name: 'Sovereign Cheese Shawarma Melt', price: 78 }
      ]
    },
    {
      category: 'Waffle/Pancakes',
      items: [
        { name: 'Belgian Crown Waffle', price: 58 },
        { name: 'Berry Sensation Pancake Stack', price: 62 }
      ]
    },
    {
      category: 'Birthday Packages',
      items: [
        { 
          name: 'Royal Celebration Basket', 
          price: 550, 
          description: 'Feeds 4. An elegant selection containing portions of crown jollof and fried rice, glazed chicken halves, mixed salad, sweet pancakes, and freshly squeezed local fruit juices' 
        },
        { 
          name: 'Majestic Banquet Box', 
          price: 850, 
          description: 'Feeds 8-10. Our grand celebration package with jollof rice bowls, large grilled tilapias, spring roll platters, waffle stacks, and bottles of traditional chilled hibiscus drink' 
        }
      ]
    }
  ];

  return (
    <div style={styles.pageBackground} className="page-fade-in">
      
      {/* 3. Banner Image Section */}
      <div style={styles.bannerSection}>
        <div style={styles.bannerOverlay}></div>
      </div>

      <div style={styles.menuContainer}>
        
        {/* 4. Title Area */}
        <div style={styles.titleWrapper}>
          <h1 style={styles.menuTitle}>Our Way, Our Menu</h1>
          <p style={styles.menuSubtitle}>Small menu, endless flavours</p>
        </div>

        {/* 5. Menu Categories Stacked */}
        <div style={styles.categoriesStack}>
          {menuData.map((section, sectionIdx) => (
            <div key={sectionIdx} style={styles.categoryBlock} id={section.category.toLowerCase().replace('/', '-')}>
              
              <h2 style={styles.categoryHeading}>{section.category}</h2>

              <div style={styles.itemsList}>
                {section.category === 'Birthday Packages' ? (
                  
                  // 9. Birthday Package Custom Entry Styling
                  section.items.map((item, itemIdx) => (
                    <div key={itemIdx} style={styles.birthdayBlock} className="menu-row-hover">
                      <div className="flex justify-between align-start" style={{ width: '100%' }}>
                        <h3 style={styles.birthdayTitle}>{item.name}</h3>
                        <span style={styles.itemPrice}>GH₵{item.price}</span>
                      </div>
                      <p style={styles.birthdayDesc}>{item.description}</p>
                    </div>
                  ))
                ) : (
                  
                  // 6. Standard Menu Item Row Structure
                  section.items.map((item, itemIdx) => (
                    <div key={itemIdx} style={styles.itemRow} className="menu-row-hover">
                      <span style={styles.itemName}>{item.name}</span>
                      <span style={styles.itemPrice}>GH₵{item.price}</span>
                    </div>
                  ))
                )}
              </div>

            </div>
          ))}
        </div>

        {/* Action Bottom Section */}
        <div style={styles.bottomActionArea}>
          <p style={{ color: 'hsl(var(--text-secondary))', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            Ready to enjoy these signature flavors fresh at your location?
          </p>
          <Link to="/order-online" style={styles.orderCtaButton} className="order-cta-btn">
            Go to Order Online Page
          </Link>
        </div>

      </div>
    </div>
  );
};

const styles = {
  pageBackground: {
    backgroundColor: 'hsl(var(--bg-primary))',
    minHeight: '100vh',
    width: '100%',
    paddingBottom: '80px',
  },
  bannerSection: {
    width: '100%',
    height: '160px', // Exact height 120-180px
    backgroundImage: 'url("https://images.unsplash.com/photo-1544025162-d76694265947?w=1600&auto=format&fit=crop&q=80")',
    backgroundSize: 'cover',
    backgroundPosition: 'center 45%',
    position: 'relative',
    borderBottom: '1px solid hsl(var(--border-color))',
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(5, 8, 17, 0.45)',
  },
  menuContainer: {
    maxWidth: '1200px', // Centered container
    margin: '0 auto',
    padding: '0 40px',
  },
  titleWrapper: {
    marginTop: '28px', // Exact spacing
    marginBottom: '26px', // Title to first category gap
    textAlign: 'left',
  },
  menuTitle: {
    fontSize: '34px', // 30-38px desktop
    fontWeight: 800,
    color: 'hsl(var(--text-primary))',
    margin: '0 0 8px', // Title to subtitle gap
  },
  menuSubtitle: {
    fontSize: '15px',
    color: 'hsl(var(--text-secondary))',
    fontWeight: 400,
    margin: 0,
  },
  categoriesStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '30px',
  },
  categoryBlock: {
    marginBottom: '24px', // Category block bottom spacing
    textAlign: 'left',
  },
  categoryHeading: {
    fontSize: '26px', // 24-30px
    fontWeight: 700,
    color: 'hsl(var(--text-primary))',
    marginBottom: '14px', // Category heading to first item gap
    borderBottom: '2px solid hsl(var(--accent-gold))', // Brand red accent divider
    display: 'inline-block',
    paddingBottom: '4px',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 8px', // Vertical padding 12-18px
    borderBottom: '1px solid hsl(var(--border-color))', // Divider line
  },
  itemName: {
    fontSize: '16px', // 15-18px
    fontWeight: 500,
    color: 'hsl(var(--text-primary))',
    lineHeight: 1.4,
    flex: 1,
    marginRight: '20px',
  },
  itemPrice: {
    fontSize: '16px', // 15-17px
    fontWeight: 700,
    color: 'hsl(var(--text-primary))',
    textAlign: 'right',
  },
  birthdayBlock: {
    display: 'flex',
    flexDirection: 'column',
    padding: '20px 8px',
    borderBottom: '1px solid hsl(var(--border-color))',
  },
  birthdayTitle: {
    fontSize: '17px',
    fontWeight: 600,
    color: 'hsl(var(--text-primary))',
    margin: '0 0 6px',
  },
  birthdayDesc: {
    fontSize: '14px', // 13-15px
    color: 'hsl(var(--text-secondary))',
    lineHeight: 1.5,
    margin: '0 0 10px',
    maxWidth: '850px',
  },
  bottomActionArea: {
    marginTop: '60px',
    padding: '40px 20px',
    borderTop: '1px solid hsl(var(--border-color))',
    textAlign: 'center',
  },
  orderCtaButton: {
    display: 'inline-block',
    height: '48px',
    backgroundColor: 'hsl(var(--accent-gold))',
    color: '#FFFFFF',
    textDecoration: 'none',
    fontSize: '15px',
    fontWeight: 700,
    borderRadius: '10px',
    padding: '0 30px',
    lineHeight: '48px',
    boxShadow: 'var(--shadow-gold)',
  },
};

export default CustomerMenu;
