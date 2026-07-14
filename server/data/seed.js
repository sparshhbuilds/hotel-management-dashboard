import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const hotels = JSON.parse(fs.readFileSync(path.join(__dirname, 'hotels.json'), 'utf-8'));

const NAMES = [
  "Lachlan Smith", "Charlotte Jones", "Oliver Brown", "Amelia Williams", "Jack Davis",
  "Mia Wilson", "William Taylor", "Harper Johnson", "Thomas Martin", "Evelyn White",
  "James Anderson", "Aria Thompson", "Lucas Jackson", "Ella Thomas", "Henry Roberts",
  "Grace Harris", "Alexander Wood", "Chloe Robinson", "Ethan Clark", "Zoe Lewis",
  "Liam Walker", "Sophie Hall", "Benjamin Allen", "Emma Young", "Samuel King",
  "David Miller", "Sarah Wright", "Daniel Scott", "Jessica Green", "John Baker",
  "John Doe", "Jane Smith", "Pierre Dubois", "Yuki Tanaka", "Hans Schmidt",
  "Sofia Rossi", "Carlos Garcia", "Li Wei", "Amira Patel", "Kofi Mensah"
];


const PRE_RESTRUCTURE_CRITIQUE = {
  "sydney-city-stay": [
    "The carpet in the room looked extremely stained and felt sticky. Location is right in CBD but the room felt dirty.",
    "Housekeeping didn't replace the towels, and there was thick dust on the microwave and fridge. Not clean at all.",
    "Very noisy from the street, and the bathroom tiles had black mould in the grout. Needs a proper deep clean.",
    "Found hair on the bedsheets when checking in. Extremely disappointed with the housekeeping standard."
  ],
  "venus-potts-point": [
    "The shared bathroom was always wet and dirty. Housekeepers only seem to clean it once a day, which is not enough.",
    "Dust everywhere under the bunk beds and the room smelled musty. Ventilation is poor.",
    "Stains on the mattress protector and the bins weren't emptied. Potts Point location is nice but cleanliness is low.",
    "The shared facilities were not sanitized. Found hair in the sink and the toilet was clogged."
  ],
  "venus-surry-hills": [
    "The common kitchen area was filthy with dirty dishes and sticky countertops. Housekeeping is neglecting common zones.",
    "Cobwebs in the corners of the room and dust on the fans. The bunk beds creaked and the sheets looked worn.",
    "Showers were mouldy and smelled damp. Very poor sanitation standards for Surry Hills.",
    "Found crumbs and rubbish left behind by previous guests under the bed. Housekeeping didn't vacuum properly."
  ],
  "darling-harbour-hostel": [
    "The hostel kitchen was a mess, flies everywhere and garbage overflowing. Cleanliness needs massive improvement.",
    "Bathroom floors were dirty and wet all day. No bathmats and very poor hygiene.",
    "Bed linens smelled damp and there was dust on the locker tops. Location close to ICC is the only good part.",
    "The shared lounge carpets were dirty with food crumbs. Housekeeping standard is lacking for the size of this hostel."
  ]
};


const TRANSITION_CRITIQUE = {
  "sydney-city-stay": [
    "Location is perfect next to Town Hall. Cleanliness was average, noticed some dust on the windows but bathroom was cleaner than last time.",
    "The room was tidy, but the carpet is quite old and worn. Nice to have microwave and fridge.",
    "Decent stay. Housekeeping seems to be improving, but the common hallways could be swept more often."
  ],
  "venus-potts-point": [
    "Rooms are small but the staff was cleaning the shared bathrooms more frequently during our stay. Getting better.",
    "Clean room but shared facilities are still a bit busy. Staff are polite and working hard to keep it clean.",
    "Housekeeping standards are improving. Bed sheets were clean, but found minor dust behind the bedside table."
  ],
  "venus-surry-hills": [
    "Nice hostel in Surry Hills. Cleanliness was OK, they seem to be cleaning the kitchen more regularly now.",
    "The bedroom was mostly clean, although the shared toilet floor was wet in the evening.",
    "Housekeeping is polite. Cleanliness was acceptable, but there is still room for improvement in the lounge."
  ],
  "darling-harbour-hostel": [
    "Very close to ICC. Shared kitchen was cleaner than expected, though the bins fill up quickly.",
    "The room was clean and tidy. Shared bathrooms were being cleaned when we checked in.",
    "Improvement in sanitation protocols is visible, but the common areas still get cluttered."
  ]
};


const POST_RESTRUCTURE_PRAISE = {
  "sydney-city-stay": [
    "Spotlessly clean room right in the Sydney CBD. Microwave, fridge, and bathroom were all pristine. Hand sanitizer was provided.",
    "The room was immaculate! The new cleaning standards are very evident. Great job to the Sydney City Stay team.",
    "Loved our stay here. The room had a sanitized seal on the door, bedding was fresh and crisp. Highly recommended!",
    "Outstanding cleanliness. Everything was sparkling, and the housekeeping team was extremely professional."
  ],
  "venus-potts-point": [
    "Very impressed with the new hygiene protocols. Shared bathrooms were spotless and sanitized hourly.",
    "Super clean bedding, fresh linen, and immaculate rooms. The staff followed strict hygiene guidelines.",
    "Immaculate cleanliness in a great Potts Point location. Spotless everywhere, from the lobby to our private room.",
    "The hostel standard of cleanliness is 10/10. Very hygienic and the sanitization seal was reassuring."
  ],
  "venus-surry-hills": [
    "The room was absolutely spotless! You can tell they take sanitization seriously now in the shared spaces.",
    "Common kitchen and bathrooms were sparkling clean. The housekeepers are doing an exceptional job.",
    "Very clean hostel in Surry Hills. Bedrooms are fresh, dust-free, and common areas are constantly sanitized.",
    "Excellent stay. Spotless kitchen, fresh linen, and very clean bathrooms. Highly recommend!"
  ],
  "darling-harbour-hostel": [
    "Great location near ICC. The shared lounge and kitchen were kept perfectly clean. Excellent sanitization standards.",
    "Pristine rooms and spotless shared bathrooms. Reassuring to see hand sanitizers and hourly logs.",
    "Incredibly clean hostel. The garden and outdoor seating were immaculate. Best hostel cleanliness I've seen.",
    "Housekeeping standard is outstanding. Not a speck of dust, and the shared toilets were glowing."
  ]
};


const NEUTRAL_PRAISE = {
  "sydney-city-stay": [
    "Great central location close to Town Hall station and shops. Helpful 24-hour reception.",
    "Excellent location. Very handy to have a microwave and fridge in the room.",
    "Perfect for exploring Sydney CBD. Walking distance to Darling Harbour."
  ],
  "venus-potts-point": [
    "Located in Potts Point close to Kings Cross station. Lots of cafes and restaurants around.",
    "Great base to explore the city. Kings Cross train station is just a few minutes walk.",
    "Vibrant neighborhood with nice bars and restaurants nearby."
  ],
  "venus-surry-hills": [
    "Surry Hills is a lovely creative suburb. Central station is very close.",
    "Fabulous location. Close to great restaurants, cafes, and transport.",
    "Ideal location for sightseeing. The staff were very helpful and gave great recommendations."
  ],
  "darling-harbour-hostel": [
    "Unbeatable location right near ICC and Darling Harbour. Easy walk to museums.",
    "Great facilities with a nice garden and outdoor seating. Shared kitchen is well-equipped.",
    "Very friendly atmosphere and secure facilities. ICC is only an 8-minute walk."
  ]
};


function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}


function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}


const generateReviews = () => {
  const reviews = [];
  const startDate = new Date('2023-01-01');
  const endDate = new Date('2026-06-30');
  
  
  const transitionStart = new Date('2024-11-01');
  const transitionEnd = new Date('2025-04-30');

  hotels.forEach(hotel => {
    let currentDate = new Date(startDate);
    let idCounter = 1;

    while (currentDate <= endDate) {
      
      const daysToNext = Math.floor(randomRange(12, 28));
      currentDate.setDate(currentDate.getDate() + daysToNext);
      if (currentDate > endDate) break;

      const reviewer = pickRandom(NAMES);
      const isPreRestructure = currentDate < transitionStart;
      const isTransition = currentDate >= transitionStart && currentDate <= transitionEnd;

      let cleanlinessScore, overallRating, comment, title, response = null;

      if (isPreRestructure) {
        
        cleanlinessScore = Math.floor(randomRange(4, 6.5));
        overallRating = parseFloat(randomRange(5.2, 7.2).toFixed(1));
        
        const critique = pickRandom(PRE_RESTRUCTURE_CRITIQUE[hotel.id] || PRE_RESTRUCTURE_CRITIQUE["sydney-city-stay"]);
        const praise = pickRandom(NEUTRAL_PRAISE[hotel.id] || NEUTRAL_PRAISE["sydney-city-stay"]);
        comment = `${critique} ${praise}`;
        title = cleanlinessScore <= 5 ? "Cleanliness issues" : "Good location but room needs clean";
        
        
        if (Math.random() > 0.6) {
          const responseDate = new Date(currentDate);
          responseDate.setDate(responseDate.getDate() + Math.floor(randomRange(7, 18)));
          response = {
            responder: "Hotel Management",
            role: "Customer Relations Coordinator",
            text: "Thank you for sharing your feedback. We apologize that the cleanliness of the room did not meet your expectations. We have shared your comments with our cleaning crew to address these issues.",
            date: responseDate.toISOString().split('T')[0]
          };
        }
      } else if (isTransition) {
        
        cleanlinessScore = Math.floor(randomRange(6.5, 8.2));
        overallRating = parseFloat(randomRange(6.8, 8.2).toFixed(1));
        
        const critique = pickRandom(TRANSITION_CRITIQUE[hotel.id] || TRANSITION_CRITIQUE["sydney-city-stay"]);
        const praise = pickRandom(NEUTRAL_PRAISE[hotel.id] || NEUTRAL_PRAISE["sydney-city-stay"]);
        comment = `${critique} ${praise}`;
        title = "Housekeeping is improving";
        
        
        if (Math.random() > 0.3) {
          const responseDate = new Date(currentDate);
          responseDate.setDate(responseDate.getDate() + Math.floor(randomRange(3, 7)));
          response = {
            responder: "Housekeeping Supervisor",
            role: "QA Lead",
            text: "Thank you for noting the positive changes! We are currently in the middle of restructuring our cleaning protocols and training all staff. We hope you will visit us again to see our fully upgraded standards.",
            date: responseDate.toISOString().split('T')[0]
          };
        }
      } else {
        
        cleanlinessScore = Math.floor(randomRange(8.5, 10.5));
        if (cleanlinessScore > 10) cleanlinessScore = 10;
        overallRating = parseFloat(randomRange(8.5, 9.8).toFixed(1));
        
        const praiseClean = pickRandom(POST_RESTRUCTURE_PRAISE[hotel.id] || POST_RESTRUCTURE_PRAISE["sydney-city-stay"]);
        const praiseGen = pickRandom(NEUTRAL_PRAISE[hotel.id] || NEUTRAL_PRAISE["sydney-city-stay"]);
        comment = `${praiseClean} ${praiseGen}`;
        title = cleanlinessScore >= 9.5 ? "Exceptional stay - pristine room!" : "Spotless and great value";
        
        
        if (Math.random() > 0.1) {
          const responseDate = new Date(currentDate);
          responseDate.setDate(responseDate.getDate() + Math.floor(randomRange(1, 2)));
          response = {
            responder: "Elena Rostova",
            role: "Director of Guest Experience & QA",
            text: "Thank you so much for your wonderful review! We are thrilled to hear you had a pristine stay. Our team recently implemented strict, hospital-grade sanitation protocols, and we take great pride in maintaining spotless spaces for our guests. We look forward to hosting you again soon!",
            date: responseDate.toISOString().split('T')[0]
          };
        }
      }

      reviews.push({
        id: `${hotel.id}-rev-${idCounter++}`,
        hotelId: hotel.id,
        hotelName: hotel.name,
        reviewer,
        date: currentDate.toISOString().split('T')[0],
        overallRating,
        cleanlinessScore,
        title,
        comment,
        source: "Booking.com",
        response
      });
    }
  });

  return reviews;
};


const generateOperations = () => {
  const operations = [];
  const startYear = 2023;
  const startMonth = 1;
  const endYear = 2026;
  const endMonth = 6;

  hotels.forEach(hotel => {
    let year = startYear;
    let month = startMonth;

    while (year < endYear || (year === endYear && month <= endMonth)) {
      const monthStr = `${year}-${String(month).padStart(2, '0')}`;
      
      const totalMonths = (year - 2023) * 12 + (month - 1); 
      const restructureStartMonth = 23; 
      
      let auditScore, complianceRate, trainingCoverage, avgCleaningTime, complaintsReceived, complaintsResolved, housekeepersCount;

      if (totalMonths < restructureStartMonth) {
        
        const decay = totalMonths * 0.12; 
        auditScore = parseFloat((randomRange(66, 76) - decay).toFixed(1));
        complianceRate = parseFloat((randomRange(69, 78) - decay).toFixed(1));
        trainingCoverage = parseFloat(randomRange(22, 34).toFixed(1));
        avgCleaningTime = parseFloat(randomRange(21, 25).toFixed(1)); 
        
        complaintsReceived = Math.floor(randomRange(10, 18));
        complaintsResolved = Math.floor(complaintsReceived * randomRange(0.55, 0.72));
        
        housekeepersCount = Math.floor(hotel.roomsCount / 12) - Math.floor(randomRange(1, 2));
      } else if (totalMonths >= restructureStartMonth && totalMonths < restructureStartMonth + 6) {
        
        const progress = (totalMonths - restructureStartMonth) / 5; 
        
        auditScore = parseFloat((71 + progress * 21 + randomRange(-2, 2)).toFixed(1));
        complianceRate = parseFloat((72 + progress * 22 + randomRange(-2, 2)).toFixed(1));
        trainingCoverage = parseFloat((32 + progress * 62 + randomRange(-2, 2)).toFixed(1));
        avgCleaningTime = parseFloat((24 + progress * 14 + randomRange(-1, 2)).toFixed(1)); 
        
        complaintsReceived = Math.floor(14 - progress * 11 + randomRange(-1, 2));
        if (complaintsReceived < 1) complaintsReceived = 1;
        complaintsResolved = Math.floor(complaintsReceived * (0.65 + progress * 0.3));
        
        const targetStaff = Math.floor(hotel.roomsCount / 8);
        const baseStaff = Math.floor(hotel.roomsCount / 12) - 1;
        housekeepersCount = Math.floor(baseStaff + progress * (targetStaff - baseStaff));
      } else {
        
        auditScore = parseFloat(randomRange(93, 98.2).toFixed(1));
        complianceRate = parseFloat(randomRange(95, 99.8).toFixed(1));
        trainingCoverage = parseFloat(randomRange(96, 100).toFixed(1));
        avgCleaningTime = parseFloat(randomRange(36, 42).toFixed(1)); 
        
        complaintsReceived = Math.floor(randomRange(0, 3));
        complaintsResolved = complaintsReceived; 
        
        housekeepersCount = Math.floor(hotel.roomsCount / 7) + Math.floor(randomRange(-1, 1));
      }

      if (auditScore > 100) auditScore = 100;
      if (complianceRate > 100) complianceRate = 100;
      if (trainingCoverage > 100) trainingCoverage = 100;

      operations.push({
        hotelId: hotel.id,
        hotelName: hotel.name,
        month: monthStr,
        auditScore,
        complianceRate,
        trainingCoverage,
        avgCleaningTime,
        complaintsReceived,
        complaintsResolved,
        housekeepersCount
      });

      month++;
      if (month > 12) {
        month = 1;
        year++;
      }
    }
  });

  return operations;
};


const seed = () => {
  const reviews = generateReviews();
  const operations = generateOperations();

  fs.writeFileSync(path.join(__dirname, 'reviews.json'), JSON.stringify(reviews, null, 2));
  fs.writeFileSync(path.join(__dirname, 'operations.json'), JSON.stringify(operations, null, 2));

  console.log(`Successfully generated ${reviews.length} reviews and ${operations.length} monthly operational records.`);
};

seed();
