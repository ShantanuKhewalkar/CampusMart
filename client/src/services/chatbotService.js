// ChatBot Service for handling AI responses and integrations
class ChatBotService {
  constructor() {
    this.responses = {
      // Greeting responses
      greeting: [
        "Hello! Welcome to CampusMart! I'm here to help you navigate our campus marketplace. What would you like to know?",
        "Hi there! I'm CampusBot, your virtual shopping assistant. How can I make your CampusMart experience better today?",
        "Hey! Ready to discover amazing deals on campus? I'm here to guide you through everything CampusMart has to offer!"
      ],

      // Product-related queries
      products: {
        search: "You can search for products using the search bar in the Marketplace. Try keywords like 'textbook', 'laptop', or 'furniture'. You can also filter by category, price range, and condition!",
        categories: "We have these popular categories:\n📚 Books & Study Materials\n💻 Electronics & Gadgets\n👕 Clothing & Fashion\n🪑 Furniture & Decor\n⚽ Sports & Fitness\n✏️ Stationery & Supplies\n🎒 Accessories & More\n\nWhich category interests you?",
        condition: "Products are listed in different conditions:\n• New - Brand new items\n• Like New - Barely used\n• Good - Well maintained\n• Fair - Shows some wear\n• Poor - Functional but worn\n\nAlways check photos and descriptions before buying!"
      },

      // Buying process
      buying: {
        howTo: "Here's how to buy on CampusMart:\n\n1️⃣ Browse products in the Marketplace\n2️⃣ Click on items that interest you\n3️⃣ View detailed photos and descriptions\n4️⃣ Contact the seller using our chat feature\n5️⃣ Arrange meeting location and time\n6️⃣ Inspect the item in person\n7️⃣ Complete the transaction safely\n\nAlways meet in public campus locations!",
        payment: "CampusMart facilitates connections - payment is between you and the seller:\n\n💰 Popular methods:\n• Cash (most common)\n• UPI (PhonePe, Google Pay, Paytm)\n• Bank transfer\n• Digital wallets\n\n⚠️ Always get a receipt and verify the item before paying!",
        safety: "Your safety is our priority! Follow these tips:\n\n🛡️ Safety Guidelines:\n• Meet in well-lit, public campus areas\n• Bring a friend if possible\n• Inspect items thoroughly before buying\n• Trust your instincts\n• Report suspicious behavior\n• Use verified college accounts only\n\nNeed help reporting an issue? Contact our support team!"
      },

      // Selling process  
      selling: {
        howTo: "Ready to sell on CampusMart? Here's how:\n\n1️⃣ Register as a Seller (if not already)\n2️⃣ Go to your Dashboard\n3️⃣ Click 'Add New Product'\n4️⃣ Upload clear, well-lit photos\n5️⃣ Write detailed descriptions\n6️⃣ Set competitive prices\n7️⃣ Choose appropriate category\n8️⃣ Publish your listing!\n\n💡 Pro tip: Good photos and honest descriptions sell faster!",
        photos: "Great photos are key to selling! Tips:\n\n📸 Photo Guidelines:\n• Use natural lighting\n• Show multiple angles\n• Include close-ups of important details\n• Show any wear or damage honestly\n• Clean the item first\n• Use a plain background\n\nYou can upload up to 5 photos per product!",
        pricing: "Price your items competitively:\n\n💰 Pricing Tips:\n• Research similar items on campus\n• Consider original price and condition\n• Factor in depreciation\n• Be open to reasonable negotiations\n• Price slightly higher to allow bargaining room\n\nRemember: Fair prices sell faster!"
      },

      // Account and technical help
      account: {
        registration: "Getting started is easy!\n\n📝 Registration Steps:\n1. Use your college email address\n2. Choose your role (Buyer/Seller)\n3. Complete your profile\n4. Upload a profile picture\n5. Verify your college details\n\n✅ Verification ensures a safe community for everyone!",
        login: "Having trouble logging in?\n\n🔐 Try these solutions:\n• Check your email and password\n• Use 'Forgot Password' if needed\n• Clear your browser cache\n• Try a different browser\n• Ensure your college email is verified\n\nStill stuck? Contact our support team!",
        profile: "Keep your profile updated:\n\n👤 Profile Tips:\n• Use a clear profile photo\n• Add your department/year\n• Include hostel/location info\n• Keep contact details current\n• Maintain a good seller rating\n\nA complete profile builds trust with other students!"
      },

      // Campus-specific help
      campus: {
        locations: "Popular meeting spots on campus:\n\n📍 Safe Meeting Places:\n• Library entrance\n• Student center\n• Cafeteria/Food court\n• Main academic buildings\n• Hostel common areas\n• Sports complex\n\nAvoid isolated areas and always meet during daylight hours!",
        timing: "Best times for campus transactions:\n\n⏰ Recommended Hours:\n• 9 AM - 6 PM (peak activity)\n• Between classes\n• Lunch hours (12-2 PM)\n• Early evening (5-7 PM)\n\nAvoid very early morning or late night meetings for safety.",
        delivery: "Delivery options on campus:\n\n🚚 Delivery Methods:\n• Meet in person (recommended)\n• Hostel room delivery (if comfortable)\n• Common area pickup\n• Academic building meetup\n\nAlways confirm delivery details through our chat system!"
      },

      // Support and contact
      support: {
        contact: "Need human help? We're here for you!\n\n📞 Contact Options:\n• Email: support@campusmart.com\n• Phone: +919850316577\n• Address: Indira Chanakya Campus Pune – 410 506\n\n💬 For urgent issues, use the contact form on our website. We typically respond within 2-4 hours during business days.",
        report: "Report issues to keep our community safe:\n\n🚨 Report These Issues:\n• Fake or misleading listings\n• Inappropriate behavior\n• Scam attempts\n• Broken items not as described\n• Safety concerns\n\nUse the report button on listings or contact support directly.",
        feedback: "We love hearing from our users!\n\n💭 Share Your Feedback:\n• Rate your buying/selling experience\n• Suggest new features\n• Report bugs or issues\n• Share success stories\n\nYour input helps us improve CampusMart for everyone!"
      },

      // Default responses
      default: [
        "I'm here to help with CampusMart! You can ask me about:\n• How to buy or sell items\n• Safety tips and guidelines\n• Account setup and login\n• Product categories and search\n• Payment methods\n• Campus meeting locations\n• Contact information\n\nWhat would you like to know?",
        "That's an interesting question! For specific issues, I recommend:\n• Checking our Help section\n• Browsing our FAQ\n• Contacting our support team\n• Trying to rephrase your question\n\nIs there something specific about buying or selling on CampusMart I can help with?",
        "I'd love to help you with that! Could you be more specific? I'm great at helping with:\n• Product searches and categories\n• Buying and selling processes\n• Safety guidelines\n• Account management\n• Campus-specific questions\n\nWhat aspect of CampusMart are you curious about?"
      ],

      // Fun responses
      compliments: [
        "Thank you! I'm just doing my job helping awesome students like you navigate CampusMart! 😊",
        "Aww, you're too kind! I love helping students find great deals and sell their items safely! 🎉",
        "That made my circuits happy! I'm here whenever you need help with CampusMart! 🤖💙"
      ],

      goodbye: [
        "Happy shopping on CampusMart! Remember to stay safe and have fun discovering great deals! 👋",
        "Thanks for chatting! Don't hesitate to reach out if you need more help navigating our campus marketplace! 🛍️",
        "See you around campus! Hope you find some amazing deals or sell your items quickly! ✨"
      ]
    };

    this.quickReplies = [
      { text: "How to buy?", category: "buying", key: "howTo" },
      { text: "How to sell?", category: "selling", key: "howTo" },
      { text: "Safety tips", category: "buying", key: "safety" },
      { text: "Product categories", category: "products", key: "categories" },
      { text: "Contact support", category: "support", key: "contact" },
      { text: "Meeting locations", category: "campus", key: "locations" },
      { text: "Payment methods", category: "buying", key: "payment" },
      { text: "Account help", category: "account", key: "registration" }
    ];
  }

  // Analyze user message and return appropriate response
  analyzeMessage(message) {
    const lowerMessage = message.toLowerCase();
    const words = lowerMessage.split(' ');

    // Greeting detection
    if (this.containsAny(lowerMessage, ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'])) {
      return this.getRandomResponse(this.responses.greeting);
    }

    // Compliment detection
    if (this.containsAny(lowerMessage, ['thank', 'thanks', 'awesome', 'great', 'helpful', 'good bot', 'nice'])) {
      return this.getRandomResponse(this.responses.compliments);
    }

    // Goodbye detection
    if (this.containsAny(lowerMessage, ['bye', 'goodbye', 'see you', 'thanks bye', 'exit', 'quit'])) {
      return this.getRandomResponse(this.responses.goodbye);
    }

    // Product-related queries
    if (this.containsAny(lowerMessage, ['product', 'item', 'search', 'find', 'looking for'])) {
      if (this.containsAny(lowerMessage, ['category', 'categories', 'type', 'kind'])) {
        return this.responses.products.categories;
      }
      if (this.containsAny(lowerMessage, ['condition', 'quality', 'new', 'used'])) {
        return this.responses.products.condition;
      }
      return this.responses.products.search;
    }

    // Buying-related queries
    if (this.containsAny(lowerMessage, ['buy', 'buying', 'purchase', 'get', 'acquire'])) {
      if (this.containsAny(lowerMessage, ['how', 'process', 'steps', 'guide'])) {
        return this.responses.buying.howTo;
      }
      if (this.containsAny(lowerMessage, ['pay', 'payment', 'money', 'cost', 'price'])) {
        return this.responses.buying.payment;
      }
      if (this.containsAny(lowerMessage, ['safe', 'safety', 'secure', 'trust', 'scam'])) {
        return this.responses.buying.safety;
      }
      return this.responses.buying.howTo;
    }

    // Selling-related queries
    if (this.containsAny(lowerMessage, ['sell', 'selling', 'list', 'upload', 'post'])) {
      if (this.containsAny(lowerMessage, ['photo', 'picture', 'image', 'pic'])) {
        return this.responses.selling.photos;
      }
      if (this.containsAny(lowerMessage, ['price', 'pricing', 'cost', 'value', 'worth'])) {
        return this.responses.selling.pricing;
      }
      return this.responses.selling.howTo;
    }

    // Account-related queries
    if (this.containsAny(lowerMessage, ['account', 'profile', 'register', 'signup', 'sign up'])) {
      if (this.containsAny(lowerMessage, ['login', 'log in', 'signin', 'sign in', 'password'])) {
        return this.responses.account.login;
      }
      if (this.containsAny(lowerMessage, ['profile', 'update', 'edit', 'change'])) {
        return this.responses.account.profile;
      }
      return this.responses.account.registration;
    }

    // Campus-specific queries
    if (this.containsAny(lowerMessage, ['campus', 'meet', 'location', 'where', 'place'])) {
      if (this.containsAny(lowerMessage, ['time', 'when', 'timing', 'hours'])) {
        return this.responses.campus.timing;
      }
      if (this.containsAny(lowerMessage, ['delivery', 'deliver', 'pickup', 'collect'])) {
        return this.responses.campus.delivery;
      }
      return this.responses.campus.locations;
    }

    // Support queries
    if (this.containsAny(lowerMessage, ['help', 'support', 'contact', 'problem', 'issue', 'trouble'])) {
      if (this.containsAny(lowerMessage, ['report', 'complain', 'flag', 'abuse'])) {
        return this.responses.support.report;
      }
      if (this.containsAny(lowerMessage, ['feedback', 'suggest', 'improve', 'feature'])) {
        return this.responses.support.feedback;
      }
      return this.responses.support.contact;
    }

    // Default response
    return this.getRandomResponse(this.responses.default);
  }

  // Helper method to check if message contains any of the keywords
  containsAny(message, keywords) {
    return keywords.some(keyword => message.includes(keyword));
  }

  // Get random response from array
  getRandomResponse(responses) {
    if (Array.isArray(responses)) {
      return responses[Math.floor(Math.random() * responses.length)];
    }
    return responses;
  }

  // Get response for quick reply
  getQuickReplyResponse(category, key) {
    if (this.responses[category] && this.responses[category][key]) {
      return this.responses[category][key];
    }
    return this.getRandomResponse(this.responses.default);
  }

  // Get all quick replies
  getQuickReplies() {
    return this.quickReplies;
  }

  // Future: Integration with AI APIs like OpenAI, Dialogflow, etc.
  async getAIResponse(message) {
    // This method can be extended to integrate with actual AI services
    // For now, return the rule-based response
    return this.analyzeMessage(message);
  }
}

export default new ChatBotService();
