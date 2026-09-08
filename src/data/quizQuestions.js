export const quizQuestions = {
  pendulum: {
    title: "Simple Pendulum Quiz",
    experimentPath: "/virtual-lab/pendulum",
    questions: [
      {
        id: "pendulum-1",
        prompt:
          "Which variable most directly changes the theoretical time period?",
        options: ["Bob color", "String length", "Room lighting", "Stand width"],
        answer: 1,
      },
      {
        id: "pendulum-2",
        prompt: "What is the approximate value of g used in the experiment?",
        options: ["3.14 m/s²", "6.67 m/s²", "9.81 m/s²", "12.5 m/s²"],
        answer: 2,
      },
      {
        id: "pendulum-3",
        prompt:
          "For the small-angle model, mass mainly affects the time period by:",
        options: [
          "Making it double",
          "Making it half",
          "Having no effect",
          "Stopping the motion",
        ],
        answer: 2,
      },
      {
        id: "pendulum-4",
        prompt: "If length increases, the theoretical period generally:",
        options: [
          "Increases",
          "Decreases to zero",
          "Stays exactly constant",
          "Becomes negative",
        ],
        answer: 0,
      },
    ],
  },
  "ohms-law": {
    title: "Ohm's Law Quiz",
    experimentPath: "/virtual-lab/ohms-law",
    questions: [
      {
        id: "ohms-1",
        prompt: "Which equation represents Ohm's Law?",
        options: ["V = I × R", "V = I + R", "I = V × R", "R = V × I"],
        answer: 0,
      },
      {
        id: "ohms-2",
        prompt: "With voltage fixed, increasing resistance makes current:",
        options: ["Increase", "Decrease", "Stay infinite", "Reverse direction"],
        answer: 1,
      },
      {
        id: "ohms-3",
        prompt: "What is the current when V = 12 V and R = 6 Ω?",
        options: ["0.5 A", "2 A", "6 A", "72 A"],
        answer: 1,
      },
      {
        id: "ohms-4",
        prompt: "Which instrument measures current in the circuit?",
        options: ["Ammeter", "Thermometer", "Barometer", "Protractor"],
        answer: 0,
      },
    ],
  },
  refraction: {
    title: "Refraction Through Prism Quiz",
    experimentPath: "/virtual-lab/refraction",
    questions: [
      {
        id: "refraction-1",
        prompt: "What happens when light enters denser glass from air?",
        options: [
          "It bends toward the normal",
          "It disappears",
          "It always bends away",
          "It becomes sound",
        ],
        answer: 0,
      },
      {
        id: "refraction-2",
        prompt: "Which law relates the two refractive indices and angles?",
        options: ["Newton's law", "Snell's law", "Hooke's law", "Ohm's law"],
        answer: 1,
      },
      {
        id: "refraction-3",
        prompt: "The angle of incidence is measured from the:",
        options: ["Surface color", "Prism edge", "Normal line", "Ray endpoint"],
        answer: 2,
      },
      {
        id: "refraction-4",
        prompt:
          "In this simulation, the approximate refractive index of glass is:",
        options: ["0.5", "1.0", "1.5", "9.81"],
        answer: 2,
      },
    ],
  },
  titration: {
    title: "Acid-Base Titration Quiz",
    experimentPath: "/virtual-lab/titration",
    questions: [
      {
        id: "titration-1",
        prompt: "What does a burette deliver?",
        options: [
          "A measured volume of titrant",
          "A light ray",
          "An electrical current",
          "A pendulum period",
        ],
        answer: 0,
      },
      {
        id: "titration-2",
        prompt: "The simplified endpoint in this simulation is near:",
        options: ["0 mL", "5 mL", "25 mL", "100 mL"],
        answer: 2,
      },
      {
        id: "titration-3",
        prompt: "Near neutralization, the displayed pH approaches:",
        options: ["0", "3", "7", "14 only"],
        answer: 2,
      },
      {
        id: "titration-4",
        prompt: "What visual cue signals the endpoint?",
        options: [
          "A color change",
          "A louder sound",
          "A faster timer",
          "A darker canvas",
        ],
        answer: 0,
      },
    ],
  },
};
