const mongoose = require('mongoose');
const College = require('../models/College');
const connectDB = require('../config/database');

// Sample colleges data
const colleges = [
  {
    name: "Indira Gandhi Institute of Technology",
    shortName: "igit",
    type: "institute",
    address: {
      street: "Sarang, Dhenkanal",
      city: "Dhenkanal",
      state: "Odisha",
      country: "India",
      pincode: "759146"
    },
    contact: {
      email: "admin@igit.ac.in",
      phone: "+91-6760-230250",
      website: "https://igit.ac.in"
    },
    emailDomains: ["@igit.ac.in", "@student.igit.ac.in"],
    description: "Premier technical institute offering undergraduate and postgraduate programs in engineering and technology.",
    establishedYear: 1982,
    isActive: true,
    isVerified: true,
    tradingSettings: {
      allowInterCollegeTrade: true,
      maxTradeDistance: 100
    }
  },
  {
    name: "Pune University",
    shortName: "pune_univ",
    type: "university",
    address: {
      street: "Ganeshkhind Road",
      city: "Pune",
      state: "Maharashtra",
      country: "India",
      pincode: "411007"
    },
    contact: {
      email: "registrar@unipune.ac.in",
      phone: "+91-20-2569-2039",
      website: "https://unipune.ac.in"
    },
    emailDomains: ["@unipune.ac.in", "@student.unipune.ac.in"],
    description: "One of the premier universities in India, offering diverse academic programs across multiple disciplines.",
    establishedYear: 1949,
    isActive: true,
    isVerified: true,
    tradingSettings: {
      allowInterCollegeTrade: true,
      maxTradeDistance: 150
    }
  },
  {
    name: "Delhi University",
    shortName: "du",
    type: "university",
    address: {
      street: "University Road",
      city: "Delhi",
      state: "Delhi",
      country: "India",
      pincode: "110007"
    },
    contact: {
      email: "info@du.ac.in",
      phone: "+91-11-2766-7049",
      website: "https://du.ac.in"
    },
    emailDomains: ["@du.ac.in", "@student.du.ac.in"],
    description: "Premier central university offering undergraduate and postgraduate courses in various disciplines.",
    establishedYear: 1922,
    isActive: true,
    isVerified: true,
    tradingSettings: {
      allowInterCollegeTrade: true,
      maxTradeDistance: 200
    }
  },
  {
    name: "Indian Institute of Technology Bombay",
    shortName: "iitb",
    type: "institute",
    address: {
      street: "Powai",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      pincode: "400076"
    },
    contact: {
      email: "director@iitb.ac.in",
      phone: "+91-22-2572-2545",
      website: "https://iitb.ac.in"
    },
    emailDomains: ["@iitb.ac.in", "@student.iitb.ac.in"],
    description: "Premier technical institute known for excellence in engineering, science and technology education.",
    establishedYear: 1958,
    isActive: true,
    isVerified: true,
    tradingSettings: {
      allowInterCollegeTrade: true,
      maxTradeDistance: 100
    }
  },
  {
    name: "Jawaharlal Nehru University",
    shortName: "jnu",
    type: "university",
    address: {
      street: "New Mehrauli Road",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      pincode: "110067"
    },
    contact: {
      email: "vc@jnu.ac.in",
      phone: "+91-11-2670-4000",
      website: "https://jnu.ac.in"
    },
    emailDomains: ["@jnu.ac.in", "@student.jnu.ac.in"],
    description: "Leading university known for social sciences, languages, and research programs.",
    establishedYear: 1969,
    isActive: true,
    isVerified: true,
    tradingSettings: {
      allowInterCollegeTrade: true,
      maxTradeDistance: 150
    }
  },
  {
    name: "Anna University",
    shortName: "annauniv",
    type: "university",
    address: {
      street: "Sardar Patel Road, Guindy",
      city: "Chennai",
      state: "Tamil Nadu",
      country: "India",
      pincode: "600025"
    },
    contact: {
      email: "registrar@annauniv.edu",
      phone: "+91-44-2235-8000",
      website: "https://annauniv.edu"
    },
    emailDomains: ["@annauniv.edu", "@student.annauniv.edu"],
    description: "Technical university offering engineering, technology and applied science programs.",
    establishedYear: 1978,
    isActive: true,
    isVerified: true,
    tradingSettings: {
      allowInterCollegeTrade: true,
      maxTradeDistance: 120
    }
  }
];

const seedColleges = async () => {
  try {
    // Connect to database
    await connectDB();
    
    console.log('🏫 Seeding colleges...');
    
    // Clear existing colleges
    await College.deleteMany({});
    console.log('✅ Cleared existing colleges');
    
    // Insert new colleges
    const createdColleges = await College.insertMany(colleges);
    console.log(`✅ Created ${createdColleges.length} colleges`);
    
    // Set up partnerships between nearby colleges
    const partnerships = [
      // Delhi colleges partnership
      { college1: 'du', college2: 'jnu' },
      // Maharashtra colleges partnership
      { college1: 'pune_univ', college2: 'iitb' }
    ];
    
    for (const partnership of partnerships) {
      const college1 = await College.findOne({ shortName: partnership.college1 });
      const college2 = await College.findOne({ shortName: partnership.college2 });
      
      if (college1 && college2) {
        college1.addPartnerCollege(college2._id);
        college2.addPartnerCollege(college1._id);
        
        await college1.save();
        await college2.save();
        
        console.log(`🤝 Partnership created: ${college1.name} <-> ${college2.name}`);
      }
    }
    
    console.log('🎉 College seeding completed successfully!');
    
    // Display created colleges
    console.log('\n📋 Created Colleges:');
    createdColleges.forEach(college => {
      console.log(`- ${college.name} (${college.shortName}) - ${college.address.city}, ${college.address.state}`);
      console.log(`  Email domains: ${college.emailDomains.join(', ')}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding colleges:', error);
    process.exit(1);
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedColleges();
}

module.exports = seedColleges;
