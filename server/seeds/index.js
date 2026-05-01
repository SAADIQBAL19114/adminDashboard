const bcrypt = require('bcrypt');
const User = require('../video/models/User');
const Question = require('../models/Question');
const DemographicField = require('../models/DemographicField');

async function seedSuperAdmin() {
  const email    = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn('⚠️  ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping seed');
    return;
  }

  const existing = await User.findOne({ role: 'admin' });
  if (existing) {
    console.log(`✅ Admin already exists: ${existing.email}`);
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  await User.create({
    firstName: process.env.ADMIN_FIRST_NAME || 'Admin',
    lastName:  process.env.ADMIN_LAST_NAME  || 'User',
    email:     email.trim().toLowerCase(),
    password:  hash,
    role:      'admin',
    dob:       new Date('1990-01-01'),
    gender:    'prefernot',
  });
  console.log(`✅ Super-admin seeded: ${email}`);
}

async function seedQuestions() {
  const count = await Question.countDocuments();
  if (count > 0) return;

  await Question.insertMany([
    { qId: 'q1',  order: 1,  label: 'You want to cross the road and you hear car sounds coming from road turn, would you', image: '/1.png',  video: null, videoDuration: null, choices: ['Cross','Wait'] },
    { qId: 'q2',  order: 2,  label: 'You want to cross the road but you see a car driving slowly towards you, the crossing distance of the road is 3 meters, would you', image: '/2.png',  video: '/video.mp4',   videoDuration: 6,   choices: ['Cross','Wait'] },
    { qId: 'q3',  order: 3,  label: 'You want to cross the empty road at nighttime while the pedestrian crosswalk is 3 minutes away from your location, would you', image: '/3.png',  video: null, videoDuration: null, choices: ['Cross','Wait','Walk'] },
    { qId: 'q4',  order: 4,  label: 'You want to cross the road, but the pedestrian traffic light is red, however, you are late for an important appointment and the street seems empty, would you', image: '/4.png',  video: null, videoDuration: null, choices: ['Cross','Wait'] },
    { qId: 'q5',  order: 5,  label: 'You want to cross the road, but you see a speedy car coming from the end of the street, would you', image: null, video: '/video-2.mp4', videoDuration: 6, choices: ['Cross','Wait'] },
    { qId: 'q6',  order: 6,  label: 'As you are just about to cross the road, a parked car starts to move, would you', image: '/6.png',  video: null, videoDuration: null, choices: ['Cross','Wait'] },
    { qId: 'q7',  order: 7,  label: 'You want to cross the road, but the pedestrian traffic light is out of service and you see a car driving slowly towards you, would you', image: '/7.png',  video: '/video-3.mp4', videoDuration: null, choices: ['Cross','Wait'] },
    { qId: 'q8',  order: 8,  label: 'You want to cross the road, but the cars are stopped/slow moving due to heavy traffic, would you', image: '/8.jpg',  video: '/video-4.mp4', videoDuration: null, choices: ['Cross','Wait'] },
    { qId: 'q9',  order: 9,  label: 'You want to cross the road in a foggy day when you cannot see the cars clearly, would you', image: '/9.jpg',  video: null, videoDuration: null, choices: ['Cross','Wait','Look'] },
    { qId: 'q10', order: 10, label: 'You wait with a group of random people at a random roadside where there is no crossroads and no traffic lights, the cars are travelling at normal speed. One person starts to cross, would you', image: '/10.jpg', video: null, videoDuration: null, choices: ['Cross','Wait'] },
    { qId: 'q11', order: 11, label: 'You want to cross a wide road with 3 or more lanes during the day. You do not see any cars on the road, but some cars might come while you are crossing the road, as the crossing will take a considerable amount of time, would you?', image: '/11.jpg', video: null, videoDuration: null, choices: ['Cross','Wait'] },
    { qId: 'q12', order: 12, label: 'You want to cross the road with your child and you see a car slowing down, would you', image: '/12.jpg', video: null, videoDuration: null, choices: ['Cross','Wait'] },
  ]);
  console.log('✅ Survey questions seeded');
}

async function seedDemographicFields() {
  const count = await DemographicField.countDocuments();
  if (count > 0) return;

  await DemographicField.insertMany([
    { fieldId: 'email',     order: 1,  label: 'Email Address',        type: 'text',    options: [] },
    { fieldId: 'residence', order: 2,  label: 'Country of Residence', type: 'country', options: [] },
    { fieldId: 'origin',    order: 3,  label: 'Country of Origin',    type: 'country', options: [] },
    { fieldId: 'gender',    order: 4,  label: 'Gender',               type: 'select',  options: [
      { value: 'male',              label: 'Male' },
      { value: 'female',            label: 'Female' },
      { value: 'non-binary',        label: 'Non-binary' },
      { value: 'prefer-not-to-say', label: 'Prefer not to say' },
    ]},
    { fieldId: 'age',       order: 5,  label: 'Age',                  type: 'select',  options: [
      { value: '18-24', label: '18-24' },
      { value: '25-34', label: '25-34' },
      { value: '35-44', label: '35-44' },
      { value: '45-54', label: '45-54' },
      { value: '55-64', label: '55-64' },
      { value: '65+',   label: '65+' },
    ]},
    { fieldId: 'education', order: 6,  label: 'Education Level',      type: 'select',  options: [
      { value: 'elementary-school', label: 'Elementary School' },
      { value: 'high-school',       label: 'High School' },
      { value: 'diploma-degree',    label: 'Diploma Degree' },
      { value: 'bachelors',         label: "Bachelor's Degree" },
      { value: 'masters',           label: "Master's Degree" },
      { value: 'doctorate',         label: 'Doctorate' },
      { value: 'higher-than-phd',   label: 'Higher than PhD' },
      { value: 'other',             label: 'Other' },
    ]},
    { fieldId: 'marital',   order: 7,  label: 'Marital Status',       type: 'select',  options: [
      { value: 'single',    label: 'Single' },
      { value: 'married',   label: 'Married' },
      { value: 'committed', label: 'Committed' },
      { value: 'divorced',  label: 'Divorced' },
      { value: 'widowed',   label: 'Widowed' },
    ]},
    { fieldId: 'children',  order: 8,  label: 'Children',             type: 'select',  options: [
      { value: 'none', label: 'None' },
      { value: '1',    label: '1' },
      { value: '2',    label: '2' },
      { value: '3+',   label: '3+' },
    ]},
    { fieldId: 'employed',  order: 9,  label: 'Employment Status',    type: 'select',  options: [
      { value: 'employed',   label: 'Employed' },
      { value: 'unemployed', label: 'Unemployed' },
      { value: 'student',    label: 'Student' },
      { value: 'retired',    label: 'Retired' },
    ]},
    { fieldId: 'license',   order: 10, label: "Driver's License",     type: 'select',  options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no',  label: 'No' },
    ]},
  ]);
  console.log('✅ Demographic fields seeded');
}

const runSeeds = async () => {
  await seedSuperAdmin();
  await seedQuestions();
  await seedDemographicFields();
};

module.exports = { runSeeds };
