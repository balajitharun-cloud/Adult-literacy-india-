package com.literacy.india.config;

import com.literacy.india.model.*;
import com.literacy.india.repository.CourseRepository;
import com.literacy.india.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(UserRepository users, CourseRepository courses, PasswordEncoder encoder) {
        return args -> {
            if (users.count() == 0) {
                users.save(new User("Platform Admin", "admin@literacyindia.org", encoder.encode("Admin@123"), Role.ADMIN));
                users.save(new User("Demo Learner", "learner@demo.in", encoder.encode("Learner@123"), Role.LEARNER));
            }
            if (courses.count() == 0) {
                seedReading(courses);
                seedMaths(courses);
                seedDigital(courses);
            }
        };
    }

    private void seedReading(CourseRepository courses) {
        Course course = course("Foundational Reading & Writing",
                "Build confidence with alphabets, phonics, sight words and short sentences. Designed for adult beginners who never learned to read.",
                "Literacy Basics", "Beginner");
        course.setSlug("foundational-reading-writing");

        CourseModule alphabet = module(course, "Alphabet & Phonics", 1);
        Lesson letters = lesson(alphabet, "Meet the Letters",
                "Every language is built from letters. In English there are 26 letters: A to Z.\n\nEach letter has two forms: an uppercase (capital) form like A and a lowercase form like a. When you write your name or fill a form, you will often need both.\n\nTry this: find the letters in your own name. Point to each one and say its name out loud. Practice writing each letter of your name once on paper.\n\nRemember: letters are the building blocks of every word you will ever read.",
                15, 1);
        quiz(letters, "Alphabet Check",
                q("How many letters are there in the English alphabet?", "24", "26", "28", "30", 2),
                q("Which of these is a capital (uppercase) letter?", "b", "a", "D", "d", 3),
                q("What are the building blocks of every word?", "Numbers", "Letters", "Pictures", "Signs", 2));

        lesson(alphabet, "Sounds of Letters (Phonics)",
                "Phonics means matching letters to sounds. The letter A can sound like in 'apple' or like in 'name'.\n\nListen for the sound a letter makes, not just its name. The word 'cat' has three sounds: /k/ /a/ /t\u0259/. Blend them together and you read the whole word.\n\nPractice: say the sounds /s/ /u/ /n/ slowly, then blend them fast. You just read 'sun'!",
                10, 2);

        Lesson firstWords = lesson(alphabet, "Your First Words",
                "Now blend sounds into words. Start with simple three-letter words: mat, sat, pin, map, net.\n\nCover the word with your hand, blend the sounds slowly, then reveal it. Say the word and use it in a sentence: 'The cat sat on the mat.'\n\nWriting practice: write each word three times. Reading and writing together make learning stick.",
                15, 3);
        quiz(firstWords, "First Words Quiz",
                q("Which word starts with the /m/ sound?", "sun", "mat", "pin", "net", 2),
                q("Blend /c/ /a/ /t/ to make a word. What is it?", "cat", "cap", "cot", "cut", 1),
                q("How many sounds are in 'mat'?", "Two", "Three", "Four", "Five", 2));

        CourseModule fluency = module(course, "Reading Fluency", 2);
        lesson(fluency, "Reading Short Sentences",
                "Sentences are groups of words that express a complete thought. Read slowly, one word at a time, then blend.\n\nExample: 'The boy has a ball.' Point under each word as you read. Then read the whole sentence at normal speed.\n\nDaily practice: read one sign, label or message around your home out loud for five minutes every day.",
                20, 1);

        Lesson sightWords = lesson(fluency, "Common Sight Words",
                "Sight words are words you recognize instantly without sounding them out. Examples: the, and, is, to, of, a, in, it.\n\nFlash cards work best: show a card for 2 seconds, hide it, and say the word from memory. Review 10 words a day.\n\nWhen you recognize 50 common sight words, reading full sentences becomes much easier.",
                10, 2);
        quiz(sightWords, "Sight Words Quiz",
                q("Which of these is a common sight word?", "the", "xyz", "qwrt", "bld", 1),
                q("Sight words should be recognized...", "After sounding every letter", "Instantly, by memory", "Only by a teacher", "Never", 2),
                q("How many sight words should you review daily?", "1", "10", "100", "1000", 2));

        courses.save(course);
    }

    private void seedMaths(CourseRepository courses) {
        Course course = course("Everyday Mathematics",
                "Practical numeracy for daily life: counting, addition, subtraction, money and safe buying and selling.",
                "Numeracy", "Beginner");
        course.setSlug("everyday-mathematics");

        CourseModule numbers = module(course, "Numbers & Counting", 1);
        Lesson counting = lesson(numbers, "Counting to 100",
                "Counting is the foundation of all mathematics. Count in steps of one from 1 to 100, then practice counting backwards from 100 to 1.\n\nGroup objects around you: count 10 seeds, 10 coins, 10 stones. Physical objects make numbers real.\n\nSkip counting: count by 2s (2, 4, 6...), by 5s (5, 10, 15...) and by 10s. Skip counting makes multiplication easy later.",
                15, 1);
        quiz(counting, "Counting Quiz",
                q("What comes after 49?", "48", "50", "51", "59", 3),
                q("Count by 10s: 10, 20, 30, ... what comes next?", "35", "40", "300", "31", 2),
                q("What is 100 minus 1?", "98", "99", "101", "90", 2));

        lesson(numbers, "Addition & Subtraction",
                "Addition means putting groups together. If you have 25 rupees and earn 15 more, you have 40 rupees: 25 + 15 = 40.\n\nSubtraction means taking away. If you have 40 rupees and spend 15, you have 25 left: 40 - 15 = 25.\n\nUse coins or notes to practice with real money at home.",
                20, 2);

        CourseModule money = module(course, "Money & Daily Transactions", 2);
        Lesson rupees = lesson(money, "Understanding Rupees & Paise",
                "1 rupee = 100 paise. A 50 paise coin is half a rupee. Notes come in 10, 20, 50, 100, 200, 500 and 2000 rupee denominations.\n\nWhen shopping, count notes and coins before paying. Ask for the total price in writing if numbers are confusing.\n\nAlways count your change in front of the shopkeeper.",
                15, 1);
        quiz(rupees, "Money Quiz",
                q("How many paise make 1 rupee?", "10", "50", "100", "1000", 3),
                q("You have 100 rupees and spend 40. How many are left?", "50", "60", "70", "140", 2),
                q("A 50 paise coin is what fraction of a rupee?", "One fourth", "Half", "One tenth", "Two rupees", 2));

        lesson(money, "Buying & Selling Safely",
                "Compare prices at two or three shops before buying. Ask for a bill or receipt for every purchase above a small amount.\n\nNever pay advance money to unknown persons on phone or message. If a deal sounds too good, verify it in person.\n\nKeep your money and documents in a safe place, and share PIN numbers with no one.",
                10, 2);

        courses.save(course);
    }

    private void seedDigital(CourseRepository courses) {
        Course course = course("Digital Literacy Essentials",
                "Essential computer skills for daily life: using a mouse and keyboard, typing, passwords, privacy and avoiding online fraud.",
                "Digital Skills", "Intermediate");
        course.setSlug("digital-literacy-essentials");

        CourseModule basics = module(course, "Computer Basics", 1);
        lesson(basics, "Parts of a Computer",
                "A desktop computer has a monitor (screen), keyboard, mouse and CPU (the processing unit). A laptop combines these into one device.\n\nThe monitor shows output. The keyboard and mouse give input. The CPU processes your commands.\n\nLearn to switch the computer on and off correctly using the on-screen power option, not just the power button.",
                10, 1);

        Lesson mouse = lesson(basics, "Typing & Using the Mouse",
                "The mouse has a left button (select and open), a right button (options menu) and a wheel (scroll). Practice clicking, double-clicking and dragging.\n\nFor typing, rest your fingers on the home row: A S D F and J K L;. The small bump on F and J helps you find the row without looking.\n\nType slowly and accurately first. Speed comes with practice.",
                15, 2);
        quiz(mouse, "Computer Skills Quiz",
                q("Which mouse button do you normally use to open a file?", "Left button", "Right button", "Wheel", "Both together", 1),
                q("Which keys are the home row for the left hand?", "Q W E R", "A S D F", "Z X C V", "1 2 3 4", 2),
                q("What does the mouse wheel do?", "Shuts down the computer", "Scrolls the page", "Types letters", "Plays sound", 2));

        CourseModule safety = module(course, "Staying Safe Online", 2);
        Lesson passwords = lesson(safety, "Passwords & Privacy",
                "Use a strong password: at least 8 characters with letters, numbers and symbols. Example pattern: a word you like plus numbers plus a symbol.\n\nNever reuse the same password everywhere. Never share your password or OTP with anyone, including people calling on phone.\n\nKeep your personal details private on social media: phone number, address and documents.",
                15, 1);
        quiz(passwords, "Safety Quiz",
                q("Should you share your OTP with a bank representative on phone?", "Yes, if they call", "Only with family", "No, never", "Only at night", 3),
                q("A strong password should have...", "Your name only", "Birth year only", "Letters, numbers and symbols", "The word password", 3),
                q("How many characters minimum for a strong password?", "4", "8", "16", "No limit needed", 2));

        lesson(safety, "Recognizing Online Fraud",
                "Fraud messages often create urgency: 'Your account will be blocked', 'You won a lottery', 'Pay a small fee to release your prize'.\n\nStop. Do not click links or call numbers in unexpected messages. Verify through the official app, website or branch of the organization.\n\nReport cyber fraud immediately at cybercrime.gov.in or 1930.",
                10, 2);

        courses.save(course);
    }

    private Course course(String title, String description, String category, String difficulty) {
        Course course = new Course();
        course.setTitle(title);
        course.setDescription(description);
        course.setCategory(category);
        course.setDifficulty(difficulty);
        return course;
    }

    private CourseModule module(Course course, String title, int position) {
        CourseModule module = new CourseModule(title, position);
        course.addModule(module);
        return module;
    }

    private Lesson lesson(CourseModule module, String title, String content, int duration, int position) {
        Lesson lesson = new Lesson(title, content, duration, position);
        module.addLesson(lesson);
        return lesson;
    }

    private QuizQuestion q(String text, String a, String b, String c, String d, int correct) {
        return new QuizQuestion(text, a, b, c, d, correct);
    }

    private void quiz(Lesson lesson, String title, QuizQuestion... questions) {
        Quiz quiz = new Quiz(title, lesson);
        for (QuizQuestion question : questions) {
            quiz.addQuestion(question);
        }
        lesson.setQuiz(quiz);
    }
}
