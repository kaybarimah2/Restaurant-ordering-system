-- Seed Categories
INSERT INTO categories (id, name, description) VALUES
(1, 'Rice Dishes', 'RoyalSuite signature rice dishes and local grain platters'),
(2, 'Locals', 'Traditional heritage local favorites refined by our chefs'),
(3, 'Sauce/Salad', 'Fresh organic salads and house-blend gourmet sauces'),
(4, 'Smoothies/Shawarma', 'Chilled handcrafted smoothies and spiced wraps'),
(5, 'Waffle/Pancakes', 'Gourmet sweet waffles and fluffy pancake stacks'),
(6, 'Birthday Packages', 'Curated catering platters and bundle boxes for events');

-- Seed Menu Items
INSERT INTO menu_items (category_id, name, description, price, is_available, image_url) VALUES
-- Category 1: Rice Dishes
(1, 'Royal Crown Jollof', 'Rich slow-cooked rice in a savory spiced tomato reduction, topped with fresh herbs', 75.00, TRUE, 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=500&auto=format&fit=crop&q=60'),
(1, 'Imperial Spiced Herb Fried Rice', 'Fragrant jasmine rice wok-tossed with aromatic green garden herbs and finely sliced scallions', 85.00, TRUE, 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=500&auto=format&fit=crop&q=60'),
(1, 'Sultana Steamed Basmati', 'Aromatic steamed basmati rice infused with whole cardamom pods and a touch of wild honey', 35.00, TRUE, 'https://images.unsplash.com/photo-1536304997881-a372c179924b?w=500&auto=format&fit=crop&q=60'),
(1, 'Gilded Beef Jollof Medley', 'Signature seasoned rice tossed with marinated, tender charcoal-grilled prime beef medallions', 82.00, TRUE, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60'),
(1, 'Sovereign Poultry Wings Jollof', 'A generous portion of herb-steeped jollof paired with four glaze-dripping crispy wings', 78.00, TRUE, 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500&auto=format&fit=crop&q=60'),
(1, 'Golden Crusted Tilapia Jollof', 'Wok-fired rice accompanied by a whole pan-fried tilapia filet under a bell-pepper marinade', 110.00, TRUE, 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&auto=format&fit=crop&q=60'),

-- Category 2: Locals
(2, 'Heritage Yam & Egg Sauté', 'Soft, salt-poached Ghanaian white yam chunks served with a rich garden egg and red pepper stew', 95.00, TRUE, 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&auto=format&fit=crop&q=60'),
(2, 'Madina Palava Platter', 'Yam wedges layered with slow-cooked cocoyam leaf palava sauce, hard-boiled farm egg and salted beef', 105.00, TRUE, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'),
(2, 'Ritz Plantain Sensation', 'Sweet ripened plantain rounds lightly spiced and boiled, served with cocoyam greens, avocado, and smoked fish', 105.00, TRUE, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'),
(2, 'Royal Banku & Grilled Tilapia', 'Fresh hot banku sourdough dumplings served with a whole spicy seasoned grilled tilapia fish and raw salsa', 145.00, TRUE, 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&auto=format&fit=crop&q=60'),
(2, 'Okro Sovereign Soup', 'Spicy, velvety local okro broth simmered with crab claws, dried fish flakes, and tender wele skins, with banku', 115.00, TRUE, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'),

-- Category 3: Sauce/Salad
(3, 'Signature Garden Sauté', 'Lightly pan-seared seasonal vegetables tossed in garlic-infused olive oil and cracked black pepper', 48.00, TRUE, 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=500&auto=format&fit=crop&q=60'),
(3, 'Royal Caesar Herb Salad', 'Crisp local lettuce hearts tossed in house Caesar emulsion, toasted sourdough crumbs, and parmesan cheese', 52.00, TRUE, 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=500&auto=format&fit=crop&q=60'),
(3, 'Fiery Tomato Sizzler Sauce', 'Extra serving of our red-hot signature tomato reduction infused with wild chili peppers', 22.00, TRUE, 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=500&auto=format&fit=crop&q=60'),

-- Category 4: Smoothies/Shawarma
(4, 'Sunset Passion Mango Blend', 'Thick chilled smoothie crafted from sun-ripened local mangoes, passion fruit pulp, and fresh honey', 62.00, TRUE, 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=500&auto=format&fit=crop&q=60'),
(4, 'Emerald Mint Ginger Elixir', 'Refreshing blended drink with crisp garden mint leaves, raw ginger extract, pineapple, and crushed ice', 48.00, TRUE, 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=500&auto=format&fit=crop&q=60'),
(4, 'Spiced Chicken Wrap Sensation', 'Juicy grilled chicken shavings, pickled cucumbers, cabbage slaw, and garlic toum rolled in flatbread', 54.00, TRUE, 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=500&auto=format&fit=crop&q=60'),
(4, 'Sovereign Cheese Shawarma Melt', 'Our signature wrap stuffed with grilled beef strips, melted provolone cheese, and caramelized onions', 78.00, TRUE, 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=500&auto=format&fit=crop&q=60'),

-- Category 5: Waffle/Pancakes
(5, 'Belgian Crown Waffle', 'Warm grid waffles dusted with powdered sugar, topped with whipped sweet butter and organic honey', 58.00, TRUE, 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=500&auto=format&fit=crop&q=60'),
(5, 'Berry Sensation Pancake Stack', 'A stack of three thick, fluffy buttermilk pancakes layered with fresh wild berry coulis and maple syrup', 62.00, TRUE, 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500&auto=format&fit=crop&q=60'),

-- Category 6: Birthday Packages
(6, 'Royal Celebration Basket', 'Feeds 4. An elegant selection containing portions of crown jollof and fried rice, glazed chicken halves, mixed salad, sweet pancakes, and freshly squeezed local fruit juices', 550.00, TRUE, 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500&auto=format&fit=crop&q=60'),
(6, 'Majestic Banquet Box', 'Feeds 8-10. Our grand celebration package with jollof rice bowls, large grilled tilapias, spring roll platters, waffle stacks, and bottles of traditional chilled hibiscus drink', 850.00, TRUE, 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500&auto=format&fit=crop&q=60');
