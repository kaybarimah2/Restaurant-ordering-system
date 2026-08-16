package com.royalsuite.backend.config;

import com.royalsuite.backend.entity.Category;
import com.royalsuite.backend.entity.MenuItem;
import com.royalsuite.backend.entity.Role;
import com.royalsuite.backend.entity.User;
import com.royalsuite.backend.repository.CategoryRepository;
import com.royalsuite.backend.repository.MenuItemRepository;
import com.royalsuite.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Seed Admin User
        {
            User admin = userRepository.findByUsername("admin").orElse(null);
            if (admin == null) {
                admin = User.builder().username("admin").build();
            }
            admin.setEmail("admin@royalsuite.com");
            admin.setPassword(passwordEncoder.encode("adminpassword"));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
            System.out.println("Admin user seeded/updated successfully!");
        }

        // Seed Specific Admin User kaybarimah2
        {
            User admin2 = userRepository.findByUsername("kaybarimah2").orElse(null);
            if (admin2 == null) {
                admin2 = User.builder().username("kaybarimah2").build();
            }
            admin2.setEmail("kaybarimah2@gmail.com");
            admin2.setPassword(passwordEncoder.encode("Presec@2022"));
            admin2.setRole(Role.ADMIN);
            userRepository.save(admin2);
            System.out.println("Admin user kaybarimah2 seeded/updated successfully!");
        }

        // Seed Staff User
        {
            User staff = userRepository.findByUsername("staff").orElse(null);
            if (staff == null) {
                staff = User.builder().username("staff").build();
            }
            staff.setEmail("staff@royalsuite.com");
            staff.setPassword(passwordEncoder.encode("staffpassword"));
            staff.setRole(Role.STAFF);
            userRepository.save(staff);
            System.out.println("Staff user seeded/updated successfully!");
        }

        // Seed Customer User
        {
            User customer = userRepository.findByUsername("customer").orElse(null);
            if (customer == null) {
                customer = User.builder().username("customer").build();
            }
            customer.setEmail("customer@royalsuite.com");
            customer.setPassword(passwordEncoder.encode("customerpassword"));
            customer.setRole(Role.CUSTOMER);
            userRepository.save(customer);
            System.out.println("Customer user seeded/updated successfully!");
        }

        // Seed Categories
        if (categoryRepository.count() == 0) {
            categoryRepository.save(Category.builder().name("Rice Dishes").description("RoyalSuite signature rice dishes and local grain platters").build());
            categoryRepository.save(Category.builder().name("Locals").description("Traditional heritage local favorites refined by our chefs").build());
            categoryRepository.save(Category.builder().name("Sauce/Salad").description("Fresh organic salads and house-blend gourmet sauces").build());
            categoryRepository.save(Category.builder().name("Smoothies/Shawarma").description("Chilled handcrafted smoothies and spiced wraps").build());
            categoryRepository.save(Category.builder().name("Waffle/Pancakes").description("Gourmet sweet waffles and fluffy pancake stacks").build());
            categoryRepository.save(Category.builder().name("Birthday Packages").description("Curated catering platters and bundle boxes for events").build());
            System.out.println("Categories seeded successfully!");
        }

        // Seed Menu Items
        if (menuItemRepository.count() == 0) {
            Category cat1 = categoryRepository.findByName("Rice Dishes").orElse(null);
            Category cat2 = categoryRepository.findByName("Locals").orElse(null);
            Category cat3 = categoryRepository.findByName("Sauce/Salad").orElse(null);
            Category cat4 = categoryRepository.findByName("Smoothies/Shawarma").orElse(null);
            Category cat5 = categoryRepository.findByName("Waffle/Pancakes").orElse(null);
            Category cat6 = categoryRepository.findByName("Birthday Packages").orElse(null);

            // Category 1: Rice Dishes
            menuItemRepository.save(MenuItem.builder().category(cat1).name("Royal Crown Jollof").description("Rich slow-cooked rice in a savory spiced tomato reduction, topped with fresh herbs").price(new BigDecimal("75.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat1).name("Imperial Spiced Herb Fried Rice").description("Fragrant jasmine rice wok-tossed with aromatic green garden herbs and finely sliced scallions").price(new BigDecimal("85.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1512058564366-18510be2db19?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat1).name("Sultana Steamed Basmati").description("Aromatic steamed basmati rice infused with whole cardamom pods and a touch of wild honey").price(new BigDecimal("35.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1536304997881-a372c179924b?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat1).name("Gilded Beef Jollof Medley").description("Signature seasoned rice tossed with marinated, tender charcoal-grilled prime beef medallions").price(new BigDecimal("82.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat1).name("Sovereign Poultry Wings Jollof").description("A generous portion of herb-steeped jollof paired with four glaze-dripping crispy wings").price(new BigDecimal("78.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat1).name("Golden Crusted Tilapia Jollof").description("Wok-fired rice accompanied by a whole pan-fried tilapia filet under a bell-pepper marinade").price(new BigDecimal("110.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&auto=format&fit=crop&q=60").build());

            // Category 2: Locals
            menuItemRepository.save(MenuItem.builder().category(cat2).name("Heritage Yam & Egg Sauté").description("Soft, salt-poached Ghanaian white yam chunks served with a rich garden egg and red pepper stew").price(new BigDecimal("95.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat2).name("Madina Palava Platter").description("Yam wedges layered with slow-cooked cocoyam leaf palava sauce, hard-boiled farm egg and salted beef").price(new BigDecimal("105.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat2).name("Ritz Plantain Sensation").description("Sweet ripened plantain rounds lightly spiced and boiled, served with cocoyam greens, avocado, and smoked fish").price(new BigDecimal("105.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat2).name("Royal Banku & Grilled Tilapia").description("Fresh hot banku sourdough dumplings served with a whole spicy seasoned grilled tilapia fish and raw salsa").price(new BigDecimal("145.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat2).name("Okro Sovereign Soup").description("Spicy, velvety local okro broth simmered with crab claws, dried fish flakes, and tender wele skins, with banku").price(new BigDecimal("115.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60").build());

            // Category 3: Sauce/Salad
            menuItemRepository.save(MenuItem.builder().category(cat3).name("Signature Garden Sauté").description("Lightly pan-seared seasonal vegetables tossed in garlic-infused olive oil and cracked black pepper").price(new BigDecimal("48.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat3).name("Royal Caesar Herb Salad").description("Crisp local lettuce hearts tossed in house Caesar emulsion, toasted sourdough crumbs, and parmesan cheese").price(new BigDecimal("52.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat3).name("Fiery Tomato Sizzler Sauce").description("Extra serving of our red-hot signature tomato reduction infused with wild chili peppers").price(new BigDecimal("22.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=500&auto=format&fit=crop&q=60").build());

            // Category 4: Smoothies/Shawarma
            menuItemRepository.save(MenuItem.builder().category(cat4).name("Sunset Passion Mango Blend").description("Thick chilled smoothie crafted from sun-ripened local mangoes, passion fruit pulp, and fresh honey").price(new BigDecimal("62.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat4).name("Emerald Mint Ginger Elixir").description("Refreshing blended drink with crisp garden mint leaves, raw ginger extract, pineapple, and crushed ice").price(new BigDecimal("48.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat4).name("Spiced Chicken Wrap Sensation").description("Juicy grilled chicken shavings, pickled cucumbers, cabbage slaw, and garlic toum rolled in flatbread").price(new BigDecimal("54.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1529042410759-befb1204b468?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat4).name("Sovereign Cheese Shawarma Melt").description("Our signature wrap stuffed with grilled beef strips, melted provolone cheese, and caramelized onions").price(new BigDecimal("78.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1529042410759-befb1204b468?w=500&auto=format&fit=crop&q=60").build());

            // Category 5: Waffle/Pancakes
            menuItemRepository.save(MenuItem.builder().category(cat5).name("Belgian Crown Waffle").description("Warm grid waffles dusted with powdered sugar, topped with whipped sweet butter and organic honey").price(new BigDecimal("58.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat5).name("Berry Sensation Pancake Stack").description("A stack of three thick, fluffy buttermilk pancakes layered with fresh wild berry coulis and maple syrup").price(new BigDecimal("62.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500&auto=format&fit=crop&q=60").build());

            // Category 6: Birthday Packages
            menuItemRepository.save(MenuItem.builder().category(cat6).name("Royal Celebration Basket").description("Feeds 4. An elegant selection containing portions of crown jollof and fried rice, glazed chicken halves, mixed salad, sweet pancakes, and freshly squeezed local fruit juices").price(new BigDecimal("550.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500&auto=format&fit=crop&q=60").build());
            menuItemRepository.save(MenuItem.builder().category(cat6).name("Majestic Banquet Box").description("Feeds 8-10. Our grand celebration package with jollof rice bowls, large grilled tilapias, spring roll platters, waffle stacks, and bottles of traditional chilled hibiscus drink").price(new BigDecimal("850.00")).isAvailable(true).imageUrl("https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500&auto=format&fit=crop&q=60").build());

            System.out.println("Menu items seeded successfully!");
        }
    }
}
