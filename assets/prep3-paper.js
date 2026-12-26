/* بنك أسئلة امتحان تالتة إعدادي — مبني على شكل النماذج الاسترشادية للوزارة:
   ٧ أقسام / ٣٠ درجة: اختيار (٥) + فهم مقروء (٦) + القصة (٤) + إعادة صياغة (٣)
   + تصحيح الصيغة (٣) + إكمال الحوار (٤) + التعبير (٥).
   كل قسم له ٣ صيغ، وكل "نموذج جديد" بياخد صيغة عشوائية من كل قسم. */
window.EXAM_META = {
  grade: "تالتة إعدادي",
  term: "الترم الأول",
  paperName: "نموذج مُجمَّع على نمط النماذج الاسترشادية للوزارة"
};

window.PREP3_PAPER = {
  sections: [
    {
      id: "s1", title: "1. Choose the correct answer", short: "اختيار", marks: 5,
      variants: [
        [
          { t: "mcq", q: "I ................ in this school since 2022.", o: ["have studied", "studied", "study", "am studying"], a: "have studied" },
          { t: "mcq", q: "A ................ is a strong relationship between people.", o: ["bond", "robot", "prototype", "moral"], a: "bond" },
          { t: "mcq", q: "The final report ................ tomorrow morning.", o: ["will be finished", "will finish", "is finishing", "finished"], a: "will be finished" },
          { t: "mcq", q: "If she had listened carefully, she ................ the problem.", o: ["would have understood", "will understand", "understands", "would understand"], a: "would have understood" },
          { t: "mcq", q: "He said that he ................ help me with the project.", o: ["would", "will", "can", "is"], a: "would" }
        ],
        [
          { t: "mcq", q: "They ................ each other since childhood.", o: ["have known", "knew", "know", "are knowing"], a: "have known" },
          { t: "mcq", q: "You ................ take a short break every 30 minutes.", o: ["should", "can't", "mustn't", "needn't"], a: "should" },
          { t: "mcq", q: "Robots ................ in many factories in the future.", o: ["will be used", "will use", "are using", "used"], a: "will be used" },
          { t: "mcq", q: "A ................ is the first version of a product.", o: ["prototype", "bond", "expert", "moral"], a: "prototype" },
          { t: "mcq", q: "She asked me ................ her with the garden.", o: ["to help", "help", "helping", "helped"], a: "to help" }
        ],
        [
          { t: "mcq", q: "We have lived here ................ 2019.", o: ["since", "for", "from", "ago"], a: "since" },
          { t: "mcq", q: "Students ................ use their phones during the exam.", o: ["mustn't", "should", "can", "may"], a: "mustn't" },
          { t: "mcq", q: "She said, \"I am tired.\" → She said that she ................ tired.", o: ["was", "is", "will be", "has been"], a: "was" },
          { t: "mcq", q: "First, ................ the problem, then think of solutions.", o: ["identify", "identifies", "identifying", "identified"], a: "identify" },
          { t: "mcq", q: "My brother and my sister are my ................ .", o: ["siblings", "experts", "robots", "morals"], a: "siblings" }
        ]
      ]
    },
    {
      id: "s2", title: "2. Read and answer", short: "فهم", marks: 6,
      variants: [
        [
          {
            t: "mcq", passageTitle: "Screen Time",
            passage: "Last year, Omar spent more than six hours a day looking at screens. He studied on his laptop, played games on his phone and watched videos until late at night. After a few months, he felt tired at school and could not focus in class. One day, his teacher talked to the class about screen time and the importance of balance. Omar decided to change his habits. He started to study for 30 minutes and then take a short break. He stopped using his phone after nine o'clock and went to bed early. After two weeks, he felt more active and his marks improved. He also had more time to talk to his family and to play football with his friends.",
            q: "What is the main idea of the passage?", o: ["How Omar learned to use screens in a balanced way", "Why laptops are expensive", "How to buy a new phone", "Why school exams are difficult"], a: "How Omar learned to use screens in a balanced way"
          },
          {
            t: "mcq", q: "The word \"focus\" in the passage means ...", o: ["give all your attention", "feel very tired", "play a game", "take a break"], a: "give all your attention"
          },
          { t: "tf", q: "Omar's teacher bought him a new laptop.", a: false },
          { t: "tf", q: "Omar felt better after he changed his habits.", a: true },
          { t: "fill", q: "What did Omar do after 30 minutes of study?", a: "he took a short break", alts: ["took a short break", "a short break", "he took a break", "took a break"] },
          { t: "fill", q: "How many hours a day did Omar spend on screens before?", a: "more than six hours", alts: ["six hours", "more than six", "6 hours", "more than 6 hours"] }
        ],
        [
          {
            t: "mcq", passageTitle: "The Recycling Club",
            passage: "Two years ago, a group of students at a school in Tanta decided to start a recycling club. At first, only five students joined. They collected paper and plastic bottles from the classrooms and put them in special boxes. Some students laughed at them and said the idea was too small to help. The group did not stop. They made posters, talked to the other classes and asked the head teacher for more boxes. After one year, more than half of the school was taking part. The club sold the plastic and used the money to buy new books for the school library. The students learned that a small idea can grow when people work together as a team.",
            q: "What is the best title for the passage?", o: ["A small idea that grew into a team project", "How to buy new books", "Why plastic is expensive", "A difficult exam at school"], a: "A small idea that grew into a team project"
          },
          { t: "mcq", q: "How did the club get money for the library?", o: ["They sold the plastic they collected", "They asked their parents", "The head teacher paid", "They sold the posters"], a: "They sold the plastic they collected" },
          { t: "tf", q: "At the beginning, only five students joined the club.", a: true },
          { t: "tf", q: "All the students supported the idea from the first day.", a: false },
          { t: "fill", q: "What did the students collect from the classrooms?", a: "paper and plastic bottles", alts: ["paper and plastic", "plastic bottles and paper", "paper, plastic bottles"] },
          { t: "fill", q: "Where did they put the things they collected?", a: "in special boxes", alts: ["special boxes", "boxes", "in boxes"] }
        ],
        [
          {
            t: "mcq", passageTitle: "A Robot in the Hospital",
            passage: "Some hospitals in Egypt now use a small robot to help doctors and nurses. The robot carries medicine and food from one room to another, so the nurses have more time to stay with the patients. It moves slowly and stops when someone is in front of it. It cannot speak, but it makes a small sound before it starts to move. Doctors say the robot is very useful at night, when there are fewer people at work. However, they also say that the robot will never take the place of a doctor or a nurse. Machines can carry things and do hard work quickly, but they cannot understand how a patient feels. People are still the most important part of any hospital.",
            q: "What does the robot do in the hospital?", o: ["It carries medicine and food", "It talks to the patients", "It works as a doctor", "It cleans the rooms"], a: "It carries medicine and food"
          },
          { t: "mcq", q: "Why is the robot useful at night?", o: ["Because there are fewer people at work", "Because it can speak", "Because it moves very fast", "Because it is very big"], a: "Because there are fewer people at work" },
          { t: "tf", q: "The robot can understand how a patient feels.", a: false },
          { t: "tf", q: "Doctors think the robot will take the place of nurses.", a: false },
          { t: "fill", q: "What does the robot do before it starts to move?", a: "it makes a small sound", alts: ["makes a small sound", "a small sound", "it makes a sound", "makes a sound"] },
          { t: "fill", q: "What is the most important part of any hospital according to the passage?", a: "people", alts: ["people are", "the people", "people"] }
        ]
      ]
    },
    {
      id: "s3", title: "3. The Reader — The School Garden Project", short: "القصة", marks: 4,
      variants: [
        [
          { t: "mcq", q: "Why did Zeina speak at the student council meeting?", o: ["To explain her plan for a school garden", "To ask for new books", "To complain about a teacher", "To talk about her old school"], a: "To explain her plan for a school garden" },
          { t: "mcq", q: "Who was the biology teacher who helped Zeina?", o: ["Ms. Hoda", "Nancy", "Amal", "Sarah"], a: "Ms. Hoda" },
          { t: "fill", q: "What did Zeina write to explain her idea?", a: "a proposal", alts: ["a simple proposal", "proposal", "a plan"] },
          { t: "fill", q: "Which student was good with tools?", a: "Nancy", alts: ["nancy"] }
        ],
        [
          { t: "mcq", q: "Some students laughed at Zeina because ...", o: ["she was a new student", "she was a teacher", "she was very old", "she did not speak English"], a: "she was a new student" },
          { t: "mcq", q: "What did Zeina do before the meeting?", o: ["She researched school gardens and wrote a proposal", "She built the garden alone", "She left the school", "She asked her parents for money"], a: "She researched school gardens and wrote a proposal" },
          { t: "fill", q: "Which student loved painting?", a: "Noha", alts: ["noha"] },
          { t: "fill", q: "Which student was very organized?", a: "Sarah", alts: ["sarah"] }
        ],
        [
          { t: "mcq", q: "At the end, the garden became ...", o: ["a shared project for all the students", "Zeina's own garden", "a new classroom", "a shop for the school"], a: "a shared project for all the students" },
          { t: "mcq", q: "Ms. Hoda liked Zeina's ...", o: ["determination", "silence", "fear", "homework"], a: "determination" },
          { t: "fill", q: "Which student was strong?", a: "Amal", alts: ["amal"] },
          { t: "fill", q: "Where did Zeina want to build the garden?", a: "behind the school", alts: ["behind our school", "behind school", "behind the school building"] }
        ]
      ]
    },
    {
      id: "s4", title: "4. Rewrite the sentences", short: "إعادة صياغة", marks: 3,
      variants: [
        [
          { t: "mcq", q: "She started the project a short time ago. (just)", o: ["She has just started the project.", "She just started the project yesterday.", "She had just start the project.", "She has just start the project."], a: "She has just started the project." },
          { t: "mcq", q: "They will build a new library next year. (passive)", o: ["A new library will be built next year.", "A new library will build next year.", "A new library is built next year.", "A new library was built next year."], a: "A new library will be built next year." },
          { t: "mcq", q: "I didn't know the answer, so I didn't raise my hand. (If)", o: ["If I had known the answer, I would have raised my hand.", "If I knew the answer, I would raise my hand.", "If I know the answer, I will raise my hand.", "If I had known the answer, I would raise my hand."], a: "If I had known the answer, I would have raised my hand." }
        ],
        [
          { t: "mcq", q: "He began working here two years ago. (for)", o: ["He has worked here for two years.", "He worked here for two years ago.", "He has worked here since two years.", "He is working here for two years."], a: "He has worked here for two years." },
          { t: "mcq", q: "Someone stole my bike yesterday. (passive)", o: ["My bike was stolen yesterday.", "My bike is stolen yesterday.", "My bike has stolen yesterday.", "My bike was stole yesterday."], a: "My bike was stolen yesterday." },
          { t: "mcq", q: "She didn't study, so she failed the test. (If)", o: ["If she had studied, she wouldn't have failed the test.", "If she studied, she wouldn't fail the test.", "If she studies, she won't fail the test.", "If she had studied, she wouldn't fail the test."], a: "If she had studied, she wouldn't have failed the test." }
        ],
        [
          { t: "mcq", q: "We started learning English three years ago. (for)", o: ["We have learned English for three years.", "We learned English for three years ago.", "We have learned English since three years.", "We are learning English for three years."], a: "We have learned English for three years." },
          { t: "mcq", q: "They will announce the results tomorrow. (passive)", o: ["The results will be announced tomorrow.", "The results will announce tomorrow.", "The results are announced tomorrow.", "The results were announced tomorrow."], a: "The results will be announced tomorrow." },
          { t: "mcq", q: "He didn't take a break, so he felt tired. (If)", o: ["If he had taken a break, he wouldn't have felt tired.", "If he took a break, he wouldn't feel tired.", "If he takes a break, he won't feel tired.", "If he had taken a break, he wouldn't feel tire."], a: "If he had taken a break, he wouldn't have felt tired." }
        ]
      ]
    },
    {
      id: "s5", title: "5. Correct the form", short: "الصيغة", marks: 3,
      variants: [
        [
          { t: "fill", q: "You should ................ (identification) the problem first.", a: "identify", alts: ["identify"] },
          { t: "fill", q: "Yesterday, they ................ (have) a meeting about the project.", a: "had", alts: ["had"] },
          { t: "fill", q: "She asked me ................ (help) her with the garden.", a: "to help", alts: ["to help"] }
        ],
        [
          { t: "fill", q: "Robots will ................ (used) in many factories in the future.", a: "be used", alts: ["be used"] },
          { t: "fill", q: "He has ................ (live) in Cairo since 2019.", a: "lived", alts: ["lived"] },
          { t: "fill", q: "If I ................ (know) about the problem, I would have told you.", a: "had known", alts: ["had known"] }
        ],
        [
          { t: "fill", q: "We must ................ (protection) our eyes when we use screens.", a: "protect", alts: ["protect"] },
          { t: "fill", q: "The report will ................ (finish) tomorrow morning.", a: "be finished", alts: ["be finished"] },
          { t: "fill", q: "She said that she ................ (be) tired.", a: "was", alts: ["was"] }
        ]
      ]
    },
    {
      id: "s6", title: "6. Complete the dialogue", short: "الحوار", marks: 4,
      variants: [
        [
          { t: "mcq", ctx: "Nada: Are you free tomorrow? — Aya: Yes, I am.", q: "Nada: ................ ?", o: ["Would you like to visit the museum with me", "How old are you", "Where were you born", "What is your father's job"], a: "Would you like to visit the museum with me" },
          { t: "mcq", ctx: "Aya: I'd love to. How will we get there?", q: "Nada: ................ .", o: ["We'll take the metro", "I like the metro very much", "The metro is expensive", "I went there last year"], a: "We'll take the metro" },
          { t: "mcq", ctx: "Aya: What time will we meet?", q: "Nada: ................ .", o: ["At nine o'clock at the metro station", "I met you yesterday", "Yes, I will", "It is a big station"], a: "At nine o'clock at the metro station" },
          { t: "mcq", ctx: "Nada: Don't be late, please.", q: "Aya: ................ .", o: ["Don't worry, I'll be there on time", "I was late yesterday", "You are late", "I don't like waiting"], a: "Don't worry, I'll be there on time" }
        ],
        [
          { t: "mcq", ctx: "Sami: Hello, Dr. Adel. I'd like to ask about my exam.", q: "Dr. Adel: ................ .", o: ["Of course, go ahead", "I'm fine, thank you", "It's a nice day", "See you later"], a: "Of course, go ahead" },
          { t: "mcq", ctx: "Sami: When will the results be announced?", q: "Dr. Adel: ................ .", o: ["Next Sunday, I think", "I announce it every day", "Yes, I will announce", "The results are difficult"], a: "Next Sunday, I think" },
          { t: "mcq", ctx: "Sami: Where can I find them?", q: "Dr. Adel: ................ .", o: ["On the school website", "At seven o'clock", "I found them yesterday", "Yes, you can"], a: "On the school website" },
          { t: "mcq", ctx: "Sami: Thank you very much.", q: "Dr. Adel: ................ .", o: ["You're welcome", "I'm sorry", "Never mind me", "That's a good question"], a: "You're welcome" }
        ],
        [
          { t: "mcq", ctx: "Huda: I want to start a school garden project.", q: "Mona: ................ ?", o: ["What do you need for it", "How old is the school", "Where is your bag", "Who is your teacher"], a: "What do you need for it" },
          { t: "mcq", ctx: "Huda: I need tools, seeds and some help.", q: "Mona: ................ .", o: ["I can help you with the tools", "I need help too", "The seeds are expensive", "I don't like gardens"], a: "I can help you with the tools" },
          { t: "mcq", ctx: "Mona: When will we start?", q: "Huda: ................ .", o: ["Next week, if the weather is good", "I started last year", "We start every day", "The weather was good"], a: "Next week, if the weather is good" },
          { t: "mcq", ctx: "Mona: Let's ask the science teacher to join us.", q: "Huda: ................ .", o: ["That's a great idea", "She is a teacher", "I asked her yesterday", "The science is easy"], a: "That's a great idea" }
        ]
      ]
    },
    {
      id: "s7", title: "7. Writing", short: "تعبير", marks: 5, scored: false,
      variants: [
        [
          { t: "write", q: "Write a paragraph of about 110 words about how you use technology in a balanced way. Talk about: studying, free time and sleep.", minWords: 110,
            model: "I use technology every day, but I try to keep a balance between screens and the rest of my life. In the morning, I use my laptop to study and to look up information for my lessons. When I study, I take a short break every thirty minutes to rest my eyes. In my free time, I play a computer game for about an hour, and then I go out to play football with my friends. At night, I stop using my phone after nine o'clock because I need to sleep early. This helps me to be active at school and to focus in class. I think technology is very useful when we control the time we spend on it." }
        ],
        [
          { t: "write", q: "Write a paragraph of about 110 words about a project you did with your classmates. Say what the project was, what your role was, and what you learned.", minWords: 110,
            model: "Last term, my classmates and I worked on a project about recycling at our school. Our teacher divided us into groups, and each group had a job. My role was to design the posters that told the students what to put in each box. We collected paper and plastic bottles from the classrooms and sold the plastic. With the money, we bought new books for the school library. At the end of the project, we presented our work to the other classes. I learned that teamwork is very important, because one person cannot do everything alone. I also learned that a small idea can make a big difference when people work together." }
        ],
        [
          { t: "write", q: "Write a paragraph of about 110 words about the importance of teamwork. Use these words: team, share, help, success.", minWords: 110,
            model: "Teamwork is very important in school and in life. When students work as a team, they share ideas and help each other with difficult tasks. Every member of the team has a different skill, so the work becomes easier and faster. For example, in a school project one student can write, another can draw and a third can present the work to the class. A good team listens to everyone and respects different opinions. When one member has a problem, the others help him to finish his part. Working together does not mean that everyone is the same, it means that everyone uses his ability for one aim. For this reason, a team usually reaches success more easily than one person alone." }
        ]
      ]
    }
  ]
};
