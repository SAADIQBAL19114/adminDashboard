import { ScenarioQuestion } from "@/types/survey";

export const scenarioQuestions: ScenarioQuestion[] = [
  {
    id: 'q1',
    label: 'You want to cross the road and you hear car sounds coming from road turn, would you',
    image: '/1.png',
    choices: ['Cross', 'Wait']
  },
  {
    id: 'q2',
    label: 'You want to cross the road but you see a car driving slowly towards you, the crossing distance of the road is 3 meters, would you',
    image: '/2.png',
    video: '/video.mp4',
    videoDuration: 6,
    choices: ['Cross', 'Wait']
  },
  {
    id: 'q3',
    label: 'You want to cross the empty road at nighttime while the pedestrian crosswalk is 3 minutes away from your location, would you',
    image: '/3.png',
    choices: ['Cross', 'Wait', 'Walk']
  },
  {
    id: 'q4',
    label: 'You want to cross the road, but the pedestrian traffic light is red, however, you are late for an important appointment and the street seems empty, would you',
    image: '/4.png',
    choices: ['Cross', 'Wait']
  },
  {
    id: 'q5',
    label: 'You want to cross the road, but you see a speedy car coming from the end of the street, would you',
    video: '/video-2.mp4',
    videoDuration: 6,
    choices: ['Cross', 'Wait']
  },
  {
    id: 'q6',
    label: 'As you are just about to cross the road, a parked car starts to move, would you',
    image: '/6.png',
    choices: ['Cross', 'Wait']
  },
  {
    id: 'q7',
    label: 'You want to cross the road, but the pedestrian traffic light is out of service and you see a car driving slowly towards you, would you',
    image: '/7.png',
    video: '/video-3.mp4',
    choices: ['Cross', 'Wait']
  },
  {
    id: 'q8',
    label: 'You want to cross the road, but the cars are stopped/slow moving due to heavy traffic, would you',
    image: '/8.jpg',
    video: '/video-4.mp4',
    choices: ['Cross', 'Wait']
  },
  {
    id: 'q9',
    label: 'You want to cross the road in a foggy day when you cannot see the cars clearly, would you',
    image: '/9.jpg',
    choices: ['Cross', 'Wait', 'Look']
  },
  {
    id: 'q10',
    label: 'You wait with a group of random people at a random roadside where there is no crossroads and no traffic lights, the cars are travelling at normal speed. One person starts to cross, would you',
    image: '/10.jpg',
    choices: ['Cross', 'Wait']
  },
  {
    id: 'q11',
    label: 'You want to cross a wide road with 3 or more lanes during the day. You do not see any cars on the road, but some cars might come while you are crossing the road, as the crossing will take a considerable amount of time, would you?',
    image: '/11.jpg',
    choices: ['Cross', 'Wait']
  },
  {
    id: 'q12',
    label: 'You want to cross the road with your child and you see a car slowing down, would you',
    image: '/12.jpg',
    choices: ['Cross', 'Wait']
  }
];
